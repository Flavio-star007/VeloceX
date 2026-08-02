import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { WorkoutSession } from '../types';

export const gpxExporter = {
  // Export to GPX format string
  generateGPX(workout: WorkoutSession): string {
    const timeISO = new Date(workout.startTime).toISOString();
    const trkpts = workout.routePoints
      .map(
        (p) => `      <trkpt lat="${p.lat}" lon="${p.lng}">
        <ele>${p.altitudeM}</ele>
        <time>${new Date(p.timestamp).toISOString()}</time>
        <extensions>
          <speed>${(p.speedKmh / 3.6).toFixed(2)}</speed>
        </extensions>
      </trkpt>`
      )
      .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="VeloceX" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${workout.title}</name>
    <time>${timeISO}</time>
  </metadata>
  <trk>
    <name>${workout.title}</name>
    <type>${workout.sportType.toUpperCase()}</type>
    <trkseg>
${trkpts || '      <trkpt lat="-23.5874" lon="-46.6576"><ele>760</ele></trkpt>'}
    </trkseg>
  </trk>
</gpx>`;
  },

  // Export to KML format string
  generateKML(workout: WorkoutSession): string {
    const coords = workout.routePoints.map((p) => `${p.lng},${p.lat},${p.altitudeM}`).join(' ');

    return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${workout.title}</name>
    <description>VeloceX - ${workout.distanceKm} km em ${Math.floor(workout.durationSeconds / 60)} min</description>
    <Placemark>
      <name>Trajeto ${workout.title}</name>
      <LineString>
        <coordinates>
          ${coords || '-46.6576,-23.5874,760 -46.6582,-23.5880,762'}
        </coordinates>
      </LineString>
    </Placemark>
  </Document>
</kml>`;
  },

  // Download raw file string
  downloadFile(content: string, fileName: string, contentType: string) {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  // Export PDF Report
  generatePDFReport(workout: WorkoutSession) {
    const doc = new jsPDF();

    // Header
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, 210, 35, 'F');

    doc.setTextColor(59, 130, 246); // blue-500
    doc.setFontSize(22);
    doc.text('VeloceX', 14, 20);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text('Relatório Oficial de Desempenho Físico e Trajeto GPS', 14, 28);

    // Title
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(16);
    doc.text(workout.title, 14, 48);

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Data: ${new Date(workout.startTime).toLocaleString('pt-BR')} | Modalidade: ${workout.sportType.toUpperCase()}`, 14, 55);

    // Grid Metrics
    doc.setLineWidth(0.5);
    doc.setDrawColor(226, 232, 240);
    doc.rect(14, 62, 182, 50);

    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);

    doc.text(`Distância: ${workout.distanceKm} km`, 20, 74);
    doc.text(`Duração: ${Math.floor(workout.durationSeconds / 60)} min ${workout.durationSeconds % 60}s`, 105, 74);

    doc.text(`Velocidade Média: ${workout.avgSpeedKmh} km/h`, 20, 86);
    doc.text(`Velocidade Máx: ${workout.maxSpeedKmh} km/h`, 105, 86);

    doc.text(`Passos Totais: ${workout.steps.toLocaleString('pt-BR')}`, 20, 98);
    doc.text(`Calorias Queimadas: ${workout.calories} kcal`, 105, 98);

    // GPS Trajectory summary
    doc.setFontSize(14);
    doc.text('Pontos GPS do Percurso:', 14, 124);

    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    let y = 132;
    workout.routePoints.slice(0, 12).forEach((pt, idx) => {
      doc.text(`#${idx + 1} - Lat: ${pt.lat.toFixed(5)}, Lng: ${pt.lng.toFixed(5)} | Vel: ${pt.speedKmh} km/h | Alt: ${pt.altitudeM}m`, 14, y);
      y += 6;
    });

    if (workout.routePoints.length > 12) {
      doc.text(`... e mais ${workout.routePoints.length - 12} pontos registrados com alta precisão GPS.`, 14, y + 4);
    }

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('Documento gerado automaticamente pelo aplicativo VeloceX - https://ai.studio/build', 14, 280);

    doc.save(`VeloceX_Treino_${workout.id}.pdf`);
  },

  // Export History Excel
  generateExcelHistory(workouts: WorkoutSession[]) {
    const rows = workouts.map((w) => ({
      ID: w.id,
      Título: w.title,
      Modalidade: w.sportType,
      Data: new Date(w.startTime).toLocaleDateString('pt-BR'),
      Hora: new Date(w.startTime).toLocaleTimeString('pt-BR'),
      'Duração (min)': (w.durationSeconds / 60).toFixed(1),
      'Distância (km)': w.distanceKm,
      'Passos': w.steps,
      'Calorias (kcal)': w.calories,
      'Vel. Média (km/h)': w.avgSpeedKmh,
      'Vel. Máxima (km/h)': w.maxSpeedKmh,
      'Pritmo (min/km)': w.avgPaceMinKm,
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Histórico de Treinos');
    XLSX.writeFile(wb, 'VeloceX_Historico_Treinos.xlsx');
  },

  // Export History CSV
  generateCSVHistory(workouts: WorkoutSession[]) {
    const headers = ['ID', 'Titulo', 'Modalidade', 'Data', 'Duracao_Min', 'Distancia_Km', 'Passos', 'Calorias', 'Vel_Media_Kmh', 'Vel_Max_Kmh'];
    const lines = workouts.map((w) => [
      w.id,
      `"${w.title}"`,
      w.sportType,
      new Date(w.startTime).toISOString(),
      (w.durationSeconds / 60).toFixed(1),
      w.distanceKm,
      w.steps,
      w.calories,
      w.avgSpeedKmh,
      w.maxSpeedKmh,
    ].join(','));

    const csvContent = [headers.join(','), ...lines].join('\n');
    this.downloadFile(csvContent, 'VeloceX_Historico_Treinos.csv', 'text/csv;charset=utf-8;');
  },
};

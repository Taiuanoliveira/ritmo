"use client";
export function ExportImage({ title, lines }: { title: string; lines: string[] }) {
  function download() {
    const c = document.createElement("canvas");
    c.width = 1080; c.height = 160 + Math.max(lines.length, 1) * 44;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#101820"; g.font = "bold 40px sans-serif"; g.fillText(title, 48, 80, 984);
    g.font = "26px sans-serif";
    lines.forEach((l, i) => g.fillText(l, 48, 150 + i * 44, 984));
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png"); a.download = "ritmo.png"; a.click();
  }
  return <button className="btn btn-ghost print:hidden" onClick={download}>Baixar imagem</button>;
}

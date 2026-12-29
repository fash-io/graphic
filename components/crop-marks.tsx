export function CropMarks({ paper = false }: { paper?: boolean }) {
  return (
    <span aria-hidden="true" className={paper ? "crop-marks crop-paper" : "crop-marks"}>
      <i className="crop-tl" />
      <i className="crop-tr" />
      <i className="crop-bl" />
      <i className="crop-br" />
    </span>
  );
}

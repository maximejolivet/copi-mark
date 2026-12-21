import { pdfjs } from "react-pdf";

// One pdf.js instance for the preview (react-pdf) and for the watermark rendering.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.mjs",
  import.meta.url
).toString();

export { pdfjs };

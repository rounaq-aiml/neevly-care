import { useEffect, useState } from "react";

/** Renders text as a QR code SVG string, locally in the browser. */
export function useQrSvg(text: string) {
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    import("qrcode")
      .then((QR) =>
        QR.toString(text, {
          type: "svg",
          errorCorrectionLevel: "L",
          margin: 1,
          color: { dark: "#2C221EFF", light: "#FFFFFFFF" },
        }),
      )
      .then((s) => alive && setSvg(s))
      .catch(() => alive && setSvg(null));
    return () => {
      alive = false;
    };
  }, [text]);
  return svg;
}

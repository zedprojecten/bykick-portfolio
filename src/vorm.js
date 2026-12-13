export const { stippel, witteStippel, rand, witteRand } = (() => {
  const stippel =
    "relative before:content-[''] before:absolute before:inset-0 before:border-2 before:border-dotted before:border-transparent before:pointer-events-none before:transition-colors before:duration-200 lg:hover:before:border-l1";
  const witteStippel =
    "relative before:content-[''] before:absolute before:inset-0 before:border-2 before:border-dotted before:border-transparent before:pointer-events-none before:transition-colors before:duration-200 lg:hover:before:border-white";
  const rand = "before:border-b-l1";
  const witteRand = "before:border-b-white";
  return { stippel, witteStippel, rand, witteRand };
})();

export const { kubisch, vloeiend } = (() => {
  let b,
    c,
    d,
    e,
    f =
      ((b = -3 * 0.65 - 1.98),
      (c = -0.98 - (-3 * 0.65 - 1.98)),
      (d = (a) => ((c * a + b) * a + 1.98) * a),
      (e = (a) => (3 * c * a + 2 * b) * a + 1.98),
      (a) => {
        let b;
        return a <= 0
          ? 0
          : a >= 1
            ? 1
            : ((-2 *
                (b = ((a) => {
                  let b = a;
                  for (let c = 0; c < 8; c++) {
                    let c = d(b) - a,
                      f = e(b);
                    if (1e-7 > Math.abs(c)) return b;
                    if (1e-7 > Math.abs(f)) break;
                    b -= c / f;
                  }
                  let c = 0,
                    f = 1;
                  for (b = a; c < f; ) {
                    let e = d(b);
                    if (1e-7 > Math.abs(e - a)) break;
                    (a > e ? (c = b) : (f = b), (b = (f + c) / 2));
                  }
                  return b;
                })(a)) +
                3) *
                b +
                0) *
              b;
      });

  const kubisch = (a) =>
    a < 0.5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2;
  const vloeiend = f;
  return { kubisch, vloeiend };
})();

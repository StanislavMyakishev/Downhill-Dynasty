// Fields on the wire are independent of property enumeration order.
const fields =
  "s x v dx h vy pitch weight cadence roll charge key trick air stamina boost land arm attack aim guard cd stagger crash sprint fork rear tapHeld".split(
    " "
  );
const rounded = new Set(
  "s x v dx h vy pitch weight cadence roll fork rear cd guard arm land boost attack aim".split(
    " "
  )
);
export function pack(g, base) {
  const { riders, events, ...world } = g;
  const rows = riders.map((r, i) => {
    const row = [],
      old = base.riders[i];
    for (const k of Object.keys(r)) {
      const v = r[k];
      if (
        typeof v === "object"
          ? JSON.stringify(v) === JSON.stringify(old[k])
          : v === old[k]
      )
        continue;
      const index = fields.indexOf(k);
      row.push(
        index < 0 ? k : index,
        rounded.has(k) ? Math.round(v * 1000) : v
      );
    }
    return row;
  });
  return { world, rows, events: g.seq === base.seq ? undefined : events };
}
export function unpack({ world, rows, events }, base) {
  return {
    ...world,
    events: events ?? base.events,
    riders: rows.map((row, i) => {
      const r = { ...base.riders[i] };
      for (let j = 0; j < row.length; j += 2) {
        const k = typeof row[j] === "string" ? row[j] : fields[row[j]];
        r[k] = rounded.has(k) ? row[j + 1] / 1000 : row[j + 1];
      }
      return r;
    }),
  };
}

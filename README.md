# Amer Karim - Wheatstone Bridge

The bridge and the potentiometer as a working page: the metre bridge reading, the correction you get by
swapping the two sides, the potentiometer comparing two emfs, the internal resistance of a cell from the
fall in balance length, and whether four resistances leave the bridge in balance.

Every number on the page comes from `lib.js`, the same file the test suite runs.

## What it does

- **The metre bridge**: the unknown resistance from the box resistance and the two lengths of wire, with the
  lengths checked to add up to 100 cm before anything is calculated.
- **The end-error correction**: the geometric mean of the reading and the reading after swapping the two
  sides, which is the standard way the practical gets the error out.
- **The potentiometer**: the unknown emf from a standard cell and the two balance lengths, and the internal
  resistance of a cell from the length it balances at on open circuit and the shorter length it falls to
  when a known resistance is across it.
- **The balance test**: the two ratios, how far apart they are as a percentage, whether that counts as
  balanced, and which pair of resistances the galvanometer throws towards when it does not.
- Refusals: a zero or negative resistance or length, two lengths that do not add up to 100 cm, and a
  shunted length that is not shorter than the open-circuit one.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module and asserts the global the page
calls exists.

## Files

- `lib.js` - the bridge, the correction, the potentiometer and the balance test, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/wheatstone.test.mjs` - the suite.

## License

MIT, Amer Karim.
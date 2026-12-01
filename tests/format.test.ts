import test from "node:test";
import assert from "node:assert/strict";
import { formatDate, formatDay, formatMonth, formatPrice, slugify } from "../lib/format";

test("formats free and paid tickets in PLN", () => {
  assert.equal(formatPrice(0), "Free");
  assert.match(formatPrice(14900), /149/);
  assert.match(formatPrice(14900), /PLN|zł/);
});
test("normalizes polish event names into URL-friendly slugs", () => {
  assert.equal(slugify("Łódź: Światło & Dźwięk!"), "lodz-swiatlo-dzwiek");
});
test("event date is formatted in Warsaw timezone", () => {
  assert.equal(formatDate("2026-12-24T23:30:00.000Z"), "25 Dec 2026");
  assert.equal(formatMonth("2026-12-24T23:30:00.000Z"), "DEC");
  assert.equal(formatDay("2026-12-24T23:30:00.000Z"), "25");
});

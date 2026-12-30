import { describe, expect, it } from "vitest";
import { knownSpelling, lookUpName } from "../src/comics/domain/nameLookup";

const known = ["Jack Kirby", "José Delbo", "Stan Lee", "Stan Lee Jr", "The Stan Lee"];
const lookUp = (typed: string, chosen: string[] = []) => lookUpName({ known, chosen }, typed);

describe("looking up a name", () => {
  it("offers everyone before anything is typed", () => expect(lookUp(" ")).toEqual({ matches: known }));
  it("narrows to the names containing what is typed", () =>
    expect(lookUp("KIR")).toEqual({ matches: ["Jack Kirby"], newName: "KIR" }));
  it("takes the words in any order", () => expect(lookUp("kirby, j").matches).toEqual(["Jack Kirby"]));
  it("ignores accents", () => expect(lookUp("jose").matches).toEqual(["José Delbo"]));
  it("puts an exact match first and does not offer it as new", () =>
    expect(lookUpName({ known: [...known].reverse(), chosen: [] }, "stan lee")).toEqual({
      matches: ["Stan Lee", "The Stan Lee", "Stan Lee Jr"],
    }));
  it("finds names saved last name first", () =>
    expect(lookUpName({ known: ["Colan, Gene"], chosen: [] }, "colan, g").matches).toEqual(["Colan, Gene"]));
  it("offers a name nobody has as new", () =>
    expect(lookUp(" Al Milgrom ")).toEqual({ matches: [], newName: "Al Milgrom" }));
  it("does not offer a chosen name again", () => expect(lookUp("jack kirby", ["Jack Kirby"])).toEqual({ matches: [] }));
});

describe("adding a typed name", () => {
  it("uses the spelling already in the collection", () =>
    expect(knownSpelling(known, "jose delbo ")).toBe("José Delbo"));
  it("knows a person by either form of their name", () => {
    expect(knownSpelling(known, "lee, stan")).toBe("Stan Lee");
    expect(knownSpelling(["Colan, Gene"], "Gene Colan")).toBe("Colan, Gene");
  });
  it("turns a new name around", () => expect(knownSpelling(known, "Milgrom, Al")).toBe("Al Milgrom"));
  it("keeps a new name as typed", () => expect(knownSpelling(known, " Al Milgrom")).toBe("Al Milgrom"));
});

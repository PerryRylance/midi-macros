import { expect, test } from "vitest";
import interpolate from "../src/macros/interpolate";
import { TextEvent } from "@perry-rylance/midi";
import UnexpectedSumDeltaError from "../src/errors/UnexpectedSumDeltaError";

test("interpolant as expected", () => {

    const actual: number[] = [];
    const events = interpolate(100, 10, (delta, interpolant) => {
        actual.push(interpolant)
        return new TextEvent(delta);
    });

    expect(actual).toHaveLength(11);

    for(let i = 0; i < actual.length; i++)
        expect(actual[i]).toBeCloseTo(i * 0.1);

});

test("emits a zero delta starting event with an interpolant of zero", () => {

    const actual: { delta: number, interpolant: number, index: number }[] = [];
    const events = interpolate(100, 10, (delta, interpolant, index) => {
        actual.push({ delta, interpolant, index });
        return new TextEvent(delta);
    });

    expect(actual[0]).toEqual({ delta: 0, interpolant: 0, index: 0 });
    expect(events).toHaveLength(11);
    expect(events[0]!.delta).toLooseEqual(0);
    expect(events.reduce((sum, { delta }) => sum + delta, 0)).toEqual(100);

});

test("throws if the starting event is given a non-zero delta", () => {

    expect(() => interpolate(100, 10, () => new TextEvent(10))).toThrow(UnexpectedSumDeltaError);

});

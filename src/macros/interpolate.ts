import type { Event } from "@perry-rylance/midi";
import UnexpectedSumDeltaError from "../errors/UnexpectedSumDeltaError";
import type { Generator } from "../types";
import partition from "./partition";

/**
 * Makes a partition of parts over duration using the generator supplied. The generator is first called once with a delta of zero and an interpolant of zero, to emit the starting value, then once per part, with the interpolant reaching one on the final part. The generator is therefore called parts + 1 times, with the index running from zero to parts inclusive.
 * @param duration Number of ticks the interpolation should take place over
 * @param parts Number of parts or steps the interpolation should be divided into
 * @param generator Callback function taking the delta and interpolant and returning one or more events
 * @returns The generated events
 */
export default function interpolate(duration: number, parts: number, generator: Generator<[delta: number, interpolant: number, index: number]>): Event[]
{
    let absolute = 0;
    let initial: Event[] | undefined;

    const emitInitial = () => {
        const generated = generator(0, 0, 0);
        const events = Array.isArray(generated) ? generated : [generated];

        if(events.reduce((sum, { delta }) => sum + delta, 0) != 0)
            throw new UnexpectedSumDeltaError();

        return events;
    };

    const rest = partition(duration, parts, (delta: number, index: number) => {
        // NB: Deferred until partition has validated its arguments, so that the generator is never called with invalid input
        initial ??= emitInitial();
        absolute += delta;
        return generator(delta, absolute / duration, index + 1);
    });

    return [...initial!, ...rest];
}

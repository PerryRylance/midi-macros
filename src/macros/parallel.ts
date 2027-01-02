import { Event, Track, TrackCollection } from "@perry-rylance/midi";

/**
 * Takes multiple lines of events and turns them into a single line, useful for things like syncopation and claves
 * @param lines Each line should be an array of events
 * @returns The combined lines as a flat array of events
 */
export default function parallel(lines: Event[][]): Event[]
{
    // NB: Assigning events swaps the track's backing array by reference. The callable form,
    // new Track().events(events), passes every event as a call argument, which overflows the
    // call stack on very large lines. flatten() only reads from these tracks, so the caller's
    // arrays are never mutated.
    const tracks = new TrackCollection(...lines.map(events => {
        const track = new Track();

        track.events = events;

        return track;
    }));

    tracks.flatten({ appendEndOfTrackEvent: false });

    if(tracks.length !== 1)
        throw new Error();

    // NB: Track.events is a CallableArray (see @perry-rylance/midi), not a plain array - it must
    // be spread into a real array here, otherwise callers relying on EventsOrCallable's
    // typeof-based branching (e.g. channel(), repeat()) misidentify it as a callback.
    return [...tracks[0]!.events];
}

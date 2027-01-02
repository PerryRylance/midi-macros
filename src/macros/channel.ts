import { ControlEvent, Event } from "@perry-rylance/midi";
import { isCallable, type EventsOrCallable } from "../types";

export default function channel(channel: number, input: EventsOrCallable)
{
    const result: Event[] = [...(isCallable(input) ? input() : input)];

    result.forEach(event => {
        if(!(event instanceof ControlEvent))
            return true;

        event.channel = channel;
    });

    return result;
}

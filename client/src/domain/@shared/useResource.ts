import { useEffect, useState } from 'react';

import { hasServiceError } from './service.helper';
import type { Service } from './service.type';

export type Result<T> = Promise<Service.DefaultResponse<T> | Service.ExceptionResponse>;

type State<T> =
    | { status: 'loading' }
    | { status: 'error' }
    | { status: 'ready'; data: T };

export function useResource<T>(load: () => Result<T>) {
    const [state, setState] = useState<State<T>>({ status: 'loading' });
    const [version, setVersion] = useState(0);

    useEffect(() => {
        let active = true;
        load().then(response => {
            if (!active) return;
            if (hasServiceError(response)) setState({ status: 'error' });
            else setState({ status: 'ready', data: response.data });
        }).catch(() => {
            if (active) setState({ status: 'error' });
        });
        return () => { active = false; };
    }, [load, version]);

    function reload() {
        setState({ status: 'loading' });
        setVersion(previous => previous + 1);
    }

    return { state, reload };
}

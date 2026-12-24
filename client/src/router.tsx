import { createBrowserRouter } from 'react-router';

import { Dashboard } from '@pages/Dashboard.page';

import { MainLayout } from './MainLayout';

/** @see https://reactrouter.com/start/data/routing */
export const router = createBrowserRouter([
    {
        path: '/',
        element: <MainLayout />,
        children: [
            {
                index: true,
                element: <Dashboard />,
            },
            {
                path: '/companies',
                lazy: async () => ({ Component: (await import('@pages/Companies.page')).Companies }),
            },
            {
                path: '/people',
                lazy: async () => ({ Component: (await import('@pages/People.page')).People }),
            },
            {
                path: '/records',
                lazy: async () => ({ Component: (await import('@pages/Records.page')).Records }),
            },
        ],
    },
]);

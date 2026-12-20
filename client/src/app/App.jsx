// Application root component.
// Wraps the app in the Browser Router so AppRouter can use <Routes>.
import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { installAudioUnlockListeners } from '@domains/viewer';
import AppRouter from './router';

export default function App() {
    useEffect(() => installAudioUnlockListeners(), []);

    return (
        <BrowserRouter>
            <AppRouter />
        </BrowserRouter>
    );
}

import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import {prewarmOfflineAssetsCache} from './utils/offlineStorage';

registerSW({ immediate: true });
void prewarmOfflineAssetsCache();

createRoot(document.getElementById('root')!).render(<App />);


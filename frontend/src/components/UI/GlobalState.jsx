import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

const GlobalState = () => {
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState(false);

    useEffect(() => {
        const handleLoading = (e) => setLoading(e.detail);
        const handleError = (e) => setApiError(e.detail);

        window.addEventListener('api_loading', handleLoading);
        window.addEventListener('api_error', handleError);

        return () => {
            window.removeEventListener('api_loading', handleLoading);
            window.removeEventListener('api_error', handleError);
        };
    }, []);

    return (
        <>
            {loading && (
                <div className="fixed top-4 right-4 z-[9999]">
                    <div className="bg-medical-dark/80 backdrop-blur-md p-2 rounded-full border border-medical-border shadow-lg">
                        <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
                    </div>
                </div>
            )}
            
            {apiError && (
                <div className="fixed bottom-4 right-4 z-[9999] bg-red-500/90 backdrop-blur-md border border-red-400 text-white p-4 rounded-xl shadow-2xl max-w-sm flex flex-col items-start gap-2 animate-bounce">
                    <div>
                        <h3 className="font-bold text-lg">API error</h3>
                        <p className="text-sm font-medium">check backend is running</p>
                    </div>
                    <button 
                        onClick={() => setApiError(false)} 
                        className="text-xs font-bold uppercase bg-white/20 px-3 py-1.5 rounded hover:bg-white/30 transition-colors"
                    >
                        Dismiss
                    </button>
                </div>
            )}
        </>
    );
};

export default GlobalState;

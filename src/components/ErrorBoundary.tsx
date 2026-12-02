import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Ocorreu um erro inesperado na interface.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string };
        if (parsed.error) {
          friendly = parsed.error.includes('permission')
            ? 'Permissão insuficiente para executar esta operação no banco de dados.'
            : parsed.error;
        }
      } catch {
        // plain error message
      }

      return (
        <div className="min-h-screen bg-[#09090B] text-[#F8FAFC] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#18181B] border border-[#DC2626]/60 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-[#EF4444]">
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h1 className="font-display font-bold text-lg text-white">
                Falha ao processar operação
              </h1>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="inline-flex items-center gap-2 bg-[#F97316] hover:bg-[#FF5500] text-white text-xs font-semibold px-4 py-2.5 rounded-md cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tentar novamente</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

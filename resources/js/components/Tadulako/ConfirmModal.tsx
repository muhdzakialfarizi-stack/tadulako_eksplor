import { AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface ConfirmModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'danger' | 'primary' | 'warning';
    loading?: boolean;
    onConfirm: () => void;
    children?: ReactNode;
}

export default function ConfirmModal({
    open,
    onOpenChange,
    title,
    description,
    confirmLabel = 'Konfirmasi',
    cancelLabel = 'Batal',
    variant = 'danger',
    loading = false,
    onConfirm,
    children,
}: ConfirmModalProps) {
    const btnColor =
        variant === 'danger'
            ? 'bg-[#DC2626] hover:bg-red-700 text-white'
            : variant === 'warning'
              ? 'bg-[#D97706] hover:bg-amber-700 text-white'
              : 'bg-[#0F766E] hover:bg-[#115E59] text-white';

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md bg-white">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-slate-900">
                        <AlertTriangle
                            className={`h-5 w-5 ${
                                variant === 'danger'
                                    ? 'text-[#DC2626]'
                                    : variant === 'warning'
                                      ? 'text-[#D97706]'
                                      : 'text-[#0F766E]'
                            }`}
                        />
                        {title}
                    </DialogTitle>
                    <DialogDescription className="text-slate-600">
                        {description}
                    </DialogDescription>
                </DialogHeader>

                {children && <div className="py-2">{children}</div>}

                <DialogFooter className="gap-2 sm:gap-2">
                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => onOpenChange(false)}
                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        disabled={loading}
                        onClick={onConfirm}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${btnColor}`}
                    >
                        {loading ? 'Memproses...' : confirmLabel}
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

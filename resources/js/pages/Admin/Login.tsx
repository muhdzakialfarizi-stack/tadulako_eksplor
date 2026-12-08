import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Compass, KeyRound, ShieldCheck } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

type Props = {
    status?: string;
};

export default function AdminLogin({ status }: Props) {
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/login', {
            onFinish: () => form.reset('password'),
        });
    };

    const loginAsDemoAdmin = () => {
        router.post('/admin/login', {
            email: 'admin@tadulakoeksplor.id',
            password: 'AdminTadulako2026!',
        });
    };

    return (
        <>
            <Head title="Login Administrator — Tadulako Eksplor" />

            <div className="flex min-h-screen flex-col justify-center bg-slate-950 px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
                <div className="mx-auto w-full max-w-md space-y-6">
                    <div className="flex items-center justify-between">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-white"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Kembali ke Beranda
                        </Link>
                        <Link
                            href="/login"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-400 transition hover:text-teal-300"
                        >
                            <Compass className="h-3.5 w-3.5" />
                            Login Peserta / Mitra
                        </Link>
                    </div>

                    <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-7 shadow-2xl shadow-black/40">
                        <div className="mb-6 flex flex-col items-center text-center">
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/15 text-amber-400">
                                <ShieldCheck className="h-6 w-6" />
                            </div>
                            <span className="mb-1.5 inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
                                Portal Khusus Administrator
                            </span>
                            <h1 className="text-xl font-bold tracking-tight text-white">
                                Login Super Admin
                            </h1>
                            <p className="mt-1 text-sm text-slate-400">
                                Akses terpisah untuk Big Data Analytics &amp;
                                Manajemen 285 Destinasi
                            </p>
                        </div>

                        {status && (
                            <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-center text-sm font-medium text-emerald-300">
                                {status}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-5">
                            <div className="space-y-2">
                                <Label
                                    htmlFor="admin-email"
                                    className="text-slate-200"
                                >
                                    Email Administrator
                                </Label>
                                <Input
                                    id="admin-email"
                                    type="email"
                                    name="email"
                                    value={form.data.email}
                                    onChange={(e) =>
                                        form.setData('email', e.target.value)
                                    }
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    placeholder="admin@tadulakoeksplor.id"
                                    className="border-slate-700 bg-slate-950 text-white placeholder:text-slate-500 focus-visible:ring-amber-500"
                                />
                                <InputError message={form.errors.email} />
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="admin-password"
                                    className="text-slate-200"
                                >
                                    Password Administrator
                                </Label>
                                <PasswordInput
                                    id="admin-password"
                                    name="password"
                                    value={form.data.password}
                                    onChange={(e) =>
                                        form.setData('password', e.target.value)
                                    }
                                    required
                                    autoComplete="current-password"
                                    placeholder="Masukkan password admin"
                                    className="border-slate-700 bg-slate-950 text-white placeholder:text-slate-500 focus-visible:ring-amber-500"
                                />
                                <InputError message={form.errors.password} />
                            </div>

                            <div className="flex items-center space-x-2.5">
                                <Checkbox
                                    id="admin-remember"
                                    checked={form.data.remember}
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            'remember',
                                            Boolean(checked),
                                        )
                                    }
                                    className="border-slate-600 data-[state=checked]:border-amber-500 data-[state=checked]:bg-amber-500"
                                />
                                <Label
                                    htmlFor="admin-remember"
                                    className="text-sm text-slate-300"
                                >
                                    Ingat sesi admin ini
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                disabled={form.processing}
                                data-test="admin-login-button"
                                className="w-full bg-amber-500 font-semibold text-slate-950 hover:bg-amber-400"
                            >
                                {form.processing && <Spinner />}
                                Masuk ke Dashboard Admin
                            </Button>
                        </form>

                        <div className="mt-6 space-y-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                                    <KeyRound className="h-3.5 w-3.5" />
                                    Kredensial Demo Admin
                                </span>
                                <button
                                    type="button"
                                    onClick={loginAsDemoAdmin}
                                    disabled={form.processing}
                                    className="rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
                                >
                                    Masuk Cepat Admin
                                </button>
                            </div>
                            <div className="space-y-0.5 rounded-lg bg-slate-950/70 px-3 py-2 font-mono text-[11px] text-slate-300">
                                <div>Email: admin@tadulakoeksplor.id</div>
                                <div>Pass : AdminTadulako2026!</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

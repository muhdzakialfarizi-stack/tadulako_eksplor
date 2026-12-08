import { Form, Head, router } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
/* @chisel-registration */
import { register } from '@/routes';
/* @end-chisel-registration */
import { store } from '@/routes/login';
import { request } from '@/routes/password';
/* @chisel-passkeys */
import PasskeyVerify from '@/components/passkey-verify';
/* @end-chisel-passkeys */

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Log in" />

            {/* @chisel-passkeys */}
            <PasskeyVerify />
            {/* @end-chisel-passkeys */}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="email"
                                    placeholder="email@example.com"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Password</Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="ml-auto text-sm"
                                            tabIndex={5}
                                        >
                                            Forgot your password?
                                        </TextLink>
                                    )}
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Password"
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center space-x-3">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                />
                                <Label htmlFor="remember">Remember me</Label>
                            </div>

                            <Button
                                type="submit"
                                className="mt-4 w-full"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Log in
                            </Button>
                        </div>

                        {/* @chisel-registration */}
                        <div className="text-center text-sm text-muted-foreground">
                            Belum punya akun wisatawan?{' '}
                            <TextLink href={register()} tabIndex={5}>
                                Daftar sekarang
                            </TextLink>
                        </div>
                        {/* @end-chisel-registration */}

                        <div className="mt-2 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 space-y-2">
                            <p className="text-xs font-semibold text-[#0F766E]">
                                Demo Akses Cepat Peserta &amp; Mitra (Password: password)
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.post('/login', {
                                            email: 'wisatawan@tadulakoeksplor.id',
                                            password: 'password',
                                        })
                                    }
                                    className="rounded-lg border border-teal-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-teal-100"
                                >
                                    Wisatawan
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.post('/login', {
                                            email: 'mitra@tadulakoeksplor.id',
                                            password: 'password',
                                        })
                                    }
                                    className="rounded-lg border border-sky-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-sky-100"
                                >
                                    Mitra
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </Form>

            {status && (
                <div className="mb-4 text-center text-sm font-medium text-green-600">
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Login Peserta & Mitra',
    description: 'Masuk sebagai Wisatawan atau Mitra Pengelola Destinasi',
};

import { Head } from '@inertiajs/react';
import TextLink from '@/components/text-link';
import { login } from '@/routes';

export default function Register() {
    return (
        <>
            <Head title="Registration Disabled" />
            <div className="flex flex-col gap-4 text-center text-sm text-muted-foreground">
                <p>
                    Public registration is disabled. Please sign in using an
                    administrator account.
                </p>
                <div>
                    <TextLink href={login()}>Back to Log in</TextLink>
                </div>
            </div>
        </>
    );
}

Register.layout = {
    title: 'Registration disabled',
    description: 'Administrator access only',
};

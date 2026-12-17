import { getApiServer } from '../meta/api';
import { ApiPostError } from '../errors';

export interface EmailChallenge {
    uuid: string;
    created: number;
}

export interface EmailChallengeResponse {
    code?: string;
    tosRequired?: boolean;
}

export const requestChallenge = async (email: string): Promise<EmailChallenge> => {
    const response = await fetch(`${getApiServer()}/user/email_challenge`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
    });

    if (!response.ok) {
        const fallback = 'Unable to request an email login challenge';
        let data: { error?: string } | null;
        try {
            data = await response.json();
        } catch (e) {
            throw new ApiPostError(fallback);
        }

        throw new ApiPostError(data && typeof data.error === 'string' ? data.error : fallback);
    }

    return (await response.json()) as EmailChallenge;
};

export const respondToChallenge = async (
    uuid: string,
    code: string,
    acceptedTos: boolean = false
): Promise<EmailChallengeResponse> => {
    const response = await fetch(`${getApiServer()}/email_challenge/${uuid}/respond`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code, accepted_tos: acceptedTos }),
    });

    const fallback = 'Unable to respond to the email login challenge';
    let data: { code?: string; error?: string; tos_required?: boolean } | null;
    try {
        data = await response.json();
    } catch (e) {
        throw new ApiPostError(fallback);
    }

    if (response.status === 400 && data && data.tos_required === true) {
        return {
            tosRequired: true,
        };
    }

    if (!response.ok) {
        throw new ApiPostError(data && typeof data.error === 'string' ? data.error : fallback);
    }

    return { code: data.code };
};

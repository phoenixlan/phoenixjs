import { getApiServer } from '../meta/api';
import { ApiGetError, ApiPutError } from '../errors';
import * as Oauth from './oauth';

export type Gender = 'male' | 'female';

export interface UserPersonalia {
    user_uuid: string;
    firstname: string;
    lastname: string;
    birthdate: string;
    gender: Gender;
    phone: string;
    guardian_phone: string | null;
    created: number;
    modified: number;
}

export type PersonaliaName = Pick<UserPersonalia, 'firstname' | 'lastname'>;

export interface UserPersonaliaInput {
    firstname: string;
    surname: string;
    dateOfBirth: string;
    gender: Gender;
    phone: string;
    guardianPhone: string;
}

export const getPersonalia = async (uuid: string): Promise<UserPersonalia | null> => {
    const response = await fetch(`${getApiServer()}/user/${uuid}/personalia`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            ...(await Oauth.getAuthHeaders()),
        },
    });

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new ApiGetError("Unable to get the user's personalia");
    }

    return (await response.json()) as UserPersonalia;
};

export const upsertPersonalia = async (uuid: string, input: UserPersonaliaInput): Promise<UserPersonalia> => {
    const response = await fetch(`${getApiServer()}/user/${uuid}/personalia`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            ...(await Oauth.getAuthHeaders()),
        },
        body: JSON.stringify(input),
    });

    if (!response.ok) {
        const fallback = "Unable to update the user's personalia";
        let data: { error?: string } | null;
        try {
            data = await response.json();
        } catch (e) {
            throw new ApiPutError(fallback);
        }

        throw new ApiPutError(data && typeof data.error === 'string' ? data.error : fallback);
    }

    return (await response.json()) as UserPersonalia;
};

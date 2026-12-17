import * as Oauth from './oauth'
import * as MembershipPersonalia from './membership_personalia'
import * as Personalia from './personalia'
import * as EmailChallenge from './email_challenge'


import { getApiServer } from '../meta/api';
import {ApiGetError, AuthError, ApiPutError, ApiPatchError} from "../errors";

import {Avatar} from '../avatar';
import { FullTicket, FullTicketTransfer } from "../ticket";
import { BasicPosition } from '../position';
import { PositionFacingPositionMapping } from '../position_mapping';
import { BasicTicketVoucher } from '../ticketVoucher';
import { Friendship } from '../friend_request';
import { PaymentInfo } from '../payment';

interface UserConsent {
	consent_type: string;
	source: string;
	created: number;
}

export interface BaseUser {
	uuid: string;
	personalia: Personalia.PersonaliaName | null;
	avatar_urls: {
		sd: string;
		hd: string;
		thumb: string;
	}
}

export type BasicUserWithSecretFields = {
	personalia: Personalia.UserPersonalia | null;
	email: string;
	created: number;
	avatar_uuid: string | null;
} & BaseUser;

export type BasicUserWithMembershipPersonalia= {
	uuid: string;
	email: string;
	tos_level: number;
	created: number;
	membership_personalia: MembershipPersonalia.MembershipPersonalia | null;
	user_personalia: Personalia.UserPersonalia | null;
};

export type BasicUser = {
} & BaseUser;

export type BasicUserWithPositionMappings = {
	position_mappings: Array<PositionFacingPositionMapping>;
} & BasicUser;

export type FullUser = {
	tos_level: number;
	position_mappings: Array<PositionFacingPositionMapping>;

	consents: Array<UserConsent>;
} & BasicUserWithSecretFields;

export interface DiscordMapping {
	discord_id: string;
	username: string;
	avatar: string;
}

interface DiscordMappingCreationInformation {
	url: string;
}

export const getFriendships = async (uuid: string): Promise<Array<Friendship>> => {
	const response = await fetch(`${getApiServer()}/user/${uuid}/friendships`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		},
	});

	if (!response.ok) {
		throw new ApiGetError("Unable to get the user's active friendships");
	}

	return (await response.json()) as Array<Friendship>;
};

export const getOwnedTickets = async (uuid: string): Promise<Array<FullTicket>> => {
	const response = await fetch(`${getApiServer()}/user/${uuid}/owned_tickets`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		},
	});

	if (!response.ok) {
		throw new ApiGetError("Unable to get the user's tickets");
	}

	return (await response.json()) as Array<FullTicket>;
};

export const getPurchasedTickets = async (uuid: string): Promise<Array<FullTicket>> => {
	const response = await fetch(`${getApiServer()}/user/${uuid}/purchased_tickets`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		},
	});

	if (!response.ok) {
		throw new ApiGetError("Unable to get the user's tickets");
	}

	return (await response.json()) as Array<FullTicket>;
};

export const getPayments = async (uuid: string): Promise<Array<PaymentInfo>> => {
	const response = await fetch(`${getApiServer()}/user/${uuid}/payments`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		},
	});

	if (!response.ok) {
		throw new ApiGetError("Unable to get the user's payments");
	}

	return (await response.json()) as Array<PaymentInfo>;
};

export const getTicketVouchers = async (uuid: string): Promise<Array<BasicTicketVoucher>> => {
	const response = await fetch(`${getApiServer()}/user/${uuid}/ticket_vouchers`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		},
	});

	if (!response.ok) {
		throw new ApiGetError("Unable to get the user's ticket_vouchers");
	}

	return (await response.json()) as Array<BasicTicketVoucher>;
};

export const getTicketTransfers = async (uuid: string, event_uuid: string): Promise<Array<FullTicketTransfer>> => {
	const response = await fetch(`${getApiServer()}/user/${uuid}/ticket_transfers?event_uuid=${encodeURIComponent(event_uuid)}`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		},
	});

	if (!response.ok) {
		throw new ApiGetError("Unable to get ticket transfers");
	}

	return (await response.json()) as Array<FullTicketTransfer>;
};
export const getSeatableTickets = async (uuid: string, event_uuid?: string): Promise<Array<FullTicket>> => {
	const response = await fetch(`${getApiServer()}/user/${uuid}/seatable_tickets${event_uuid?"?event_uuid=" + event_uuid:''}`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		},
	});

	if (!response.ok) {
		throw new ApiGetError("Unable to get seatable tickets");
	}

	return (await response.json()) as Array<FullTicket>;
};

export const getAuthenticatedUser = async () => {
	const response = await fetch(`${getApiServer()}/user/current`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		}
	})
	if(!response.ok) {
		throw new AuthError("Unable to get current user");
	}

	return await response.json() as FullUser;
}

export const getUserMembershipStatus = async (uuid: string, year?: number) => {
	const response = await fetch(`${getApiServer()}/user/${uuid}/membership${year?'?year='+year:""}`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		}
	})
	if(!response.ok) {
		throw new AuthError("Unable to get membership status");
	}

	return (await response.json()).is_member as boolean;
}

export const getUser = async (uuid: string): Promise<BasicUserWithPositionMappings | FullUser> => {
	const response = await fetch(`${getApiServer()}/user/${uuid}`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		}
	})
	if(response.status === 403) {
		throw new ApiGetError("You do not have access to view this user.");
	}
	else if(!response.ok) {
		throw new ApiGetError("We were unable to get information about this user.");
	}

	return await response.json() as BasicUserWithPositionMappings | FullUser;
}

export const modifyUser = async (
    uuid: string,
    values: { email: string }) => {
	const response = await fetch(`${getApiServer()}/user/${uuid}`, {
	method: 'PATCH',
	headers: {
		'Content-Type': 'application/json',
		...(await Oauth.getAuthHeaders())
	},
	body: JSON.stringify({
		uuid,
		email: values.email
	})})
	
	if (response.status === 403) {
		throw new ApiPatchError("You do not have access to edit user information.")
	} 
	else if (!response.ok) {
		throw new ApiPatchError((await response.json())['error']);
	} 
	else {
		return await response.json();
	}
}

export const getUserActivationState = async (uuid: string) => {
	const response = await fetch(`${getApiServer()}/user/${uuid}/activation`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		}
	})
	if(response.status === 403) {
		throw new ApiGetError("You do not have access to view a user's activation status.");
	}
	else if(!response.ok) {
		throw new ApiGetError("We were unable to get this user's activation status.");
	}

	return (await response.json()).activated as boolean;
}

export const activateUser = async (uuid: string) => {
	const response = await fetch(`${getApiServer()}/user/${uuid}/activation`, {
		method: 'PATCH',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		}
	})
	if(!response.ok) {
		throw new AuthError("Unable to activate this user.");
	}
}

export const searchUsers = async (query: string) => {
	const response = await fetch(`${getApiServer()}/user/search?query=${encodeURIComponent(query)}`, {
		method: 'GET',
		headers: {
			...(await Oauth.getAuthHeaders())
		}
	})
	if(!response.ok) {
		throw new AuthError("Unable to search");
	}

	return await response.json() as Array<BasicUserWithSecretFields>;
}

export const createDiscordMappingOauthUrl = async (uuid: string) => {
	const response = await fetch(`${getApiServer()}/user/${uuid}/discord_mapping`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		}
	})
	if(!response.ok) {
		try {
			throw new ApiGetError((await response.json())['error']);
		} catch (e) {
			throw new ApiGetError("Unable to create discord mapping");
		}
	}

	return await response.json() as DiscordMappingCreationInformation;
}

export const revokeDiscordMapping = async (uuid: string) => {
	const response = await fetch(`${getApiServer()}/user/${uuid}/discord_mapping`, {
		method: 'DELETE',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		}
	})

	if(!response.ok) {
		throw new ApiGetError("Unable to revoke Discord mapping");
	}
}

export const getDiscordMapping = async (uuid: string) => {
	const response = await fetch(`${getApiServer()}/user/${uuid}/discord_mapping`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			...(await Oauth.getAuthHeaders())
		}
	})
	if(response.status === 404) {
		return null;
	}

	if(!response.ok) {
		throw new ApiGetError("Unable to get discord mapping");
	}

	return await response.json() as DiscordMapping;
}

export const getAuthenticationUrl = (callback: string, clientId: string) => {
	return `${getApiServer()}/static/login.html?redirect_uri=${encodeURIComponent(callback)}&client_id=${encodeURIComponent(clientId)}`
}

export const getFullName = (personalia: Personalia.PersonaliaName) => {
	return `${personalia.firstname} ${personalia.lastname}`
}

export { Oauth, MembershipPersonalia, Personalia, EmailChallenge };

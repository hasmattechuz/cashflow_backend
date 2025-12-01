export type UserStatusType = "active" | "inactive";

export type RoleType = "owner" | "guest";

export const roles: Record<RoleType, string> = {
	owner : "owner",
	guest : "guest",
};

export const userStatus: Record<UserStatusType, string> = {
	active : "active",
	inactive : "inactive",
};

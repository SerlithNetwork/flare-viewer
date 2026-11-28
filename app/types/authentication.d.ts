import type { IAudited } from "./audited";
import type { IPassworded } from "./security";

export interface AuthenticationForm {}

export interface AuthenticationForm$Password extends AuthenticationForm {
  username: string;
  password: string;
}

export interface FlareManagerDetails {
  username: string;
}

export interface FlareManagerDetails$Request
  extends FlareManagerDetails, IPassworded {}

export interface FlareManagerDetails$Update extends FlareManagerDetails {}

export interface FlareManagerDetails$Reset extends IPassworded {}

export interface FlareManagerDetails$View
  extends FlareManagerDetails, IAudited {}

export interface FlareUserDetails {
  name: string;
  can_manage: boolean;
}

export interface FlareUserDetails$Request extends FlareUserDetails {}

export interface FlareUserDetails$Update extends FlareUserDetails {}

export interface FlareUserDetails$View extends FlareUserDetails, IAudited {
  // Only present in the responses of create-user and reset-token
  token?: string;
}

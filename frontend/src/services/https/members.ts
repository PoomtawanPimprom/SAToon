import { LoggedInMember, Member, MemberSummary } from "../../interfaces/models";
import {
  EmailPayload,
  LoginPayload,
  PasswordPayload,
  RegisterPayload,
} from "../../interfaces/payloads";
import { getData, Id, postResult, putResult } from "./client";

export const login = (credentials: LoginPayload) =>
  postResult<LoggedInMember>("/login", credentials);

export const createMember = (member: RegisterPayload) =>
  postResult<Member>("/members", member);

export const updateEmail = (memberId: Id, email: EmailPayload) =>
  putResult<Member>(`/members/${memberId}/email`, email);

/** Ends all other logins; the answer has a new token for this one. */
export const updatePassword = (memberId: Id, password: PasswordPayload) =>
  putResult<LoggedInMember>(`/members/${memberId}/password`, password);

export const getMemberByUsername = (username: string | undefined) =>
  getData<Member>(`/login/${username}`);

export async function getMembers(): Promise<MemberSummary[] | false> {
  try {
    return await getData<MemberSummary[]>("/members");
  } catch (error) {
    console.error("Error getting members: " + error);
    return false;
  }
}

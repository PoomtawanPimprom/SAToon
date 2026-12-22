import { Member } from "../../interfaces/models";
import { LoginPayload, RegisterPayload } from "../../interfaces/payloads";
import { getData, postResult } from "./client";

export const login = (credentials: LoginPayload) =>
  postResult<Member>("/login", credentials);

export const createMember = (member: RegisterPayload) =>
  postResult<Member>("/members", member);

export const getMemberByUsername = (username: string | undefined) =>
  getData<Member>(`/login/${username}`);

export async function getMembers(): Promise<Member[] | false> {
  try {
    return await getData<Member[]>("/members");
  } catch (error) {
    console.error("Error getting members: " + error);
    return false;
  }
}

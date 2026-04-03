import { AppDataSource } from "../db/connection";
import { User } from "../entities/User";

const getUserRepository = () => {
  return AppDataSource.getRepository(User);
};

export const findUserByEmail = async (email: string): Promise<User | null> => {
  if (!email) {
    return null;
  }
  const userRepository = getUserRepository();
  return userRepository.findOne({ where: { email, is_deleted: false } });
};

export const findUserByUsername = async (
  username: string,
): Promise<User | null> => {
  if (!username) {
    return null;
  }
  const userRepository = getUserRepository();
  return userRepository.findOne({ where: { username, is_deleted: false } });
};

// export const findUserById = async (user_id: number): Promise<User | null> => {
//   const userRepository = getUserRepository();
//   return userRepository.findOne({ where: { user_id, is_deleted: false } });
// };

export const findUserByPid = async (user_pid: string): Promise<User | null> => {
  if (!user_pid) {
    return null;
  }
  const userRepository = getUserRepository();
  return userRepository.findOne({ where: { user_pid, is_deleted: false } });
};

export const createUser = async (data: Partial<User>): Promise<User> => {
  const userRepository = getUserRepository();
  const user = userRepository.create(data);
  return userRepository.save(user);
};

export const updateUser = async (user: User): Promise<User> => {
  const userRepository = getUserRepository();
  return userRepository.save(user);
};

export const findUserByRefreshToken = async (
  refresh_token: string,
): Promise<User | null> => {
  if (!refresh_token) {
    return null;
  }
  const userRepository = getUserRepository();
  return userRepository.findOne({
    where: { refresh_token, is_deleted: false },
  });
};

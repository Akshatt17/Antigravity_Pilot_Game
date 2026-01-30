import { GoogleAuthProvider, signInWithPopup, type User } from 'firebase/auth';
import { auth } from './firebase';

const provider = new GoogleAuthProvider();

export const signIn = async (): Promise<User | null> => {
    try {
        const result = await signInWithPopup(auth, provider);
        return result.user;
    } catch (error) {
        console.error('Error signing in', error);
        return null;
    }
};

export const logout = async () => {
    try {
        await auth.signOut();
    } catch (error) {
        console.error('Error signing out', error);
    }
};

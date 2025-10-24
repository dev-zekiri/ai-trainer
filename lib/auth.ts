import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { User, AuthUser } from './types';

export class AuthService {
  // Create user account with email and password
  static async createUser(email: string, password: string, fullName: string, displayName?: string): Promise<User> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      // Create user document in Firestore
      const userData: Omit<User, 'id'> = {
        email: firebaseUser.email!,
        displayName: displayName || fullName, // Use fullName as fallback if no displayName provided
        fullName: fullName,
        role: 'user', // Default role
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      console.log('Creating user in Firestore:', userData);
      await setDoc(doc(db, 'users', firebaseUser.uid), userData);
      console.log('User created successfully in Firestore');
      
      return {
        id: firebaseUser.uid,
        ...userData
      };
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  // Sign in with email and password
  static async signIn(email: string, password: string): Promise<AuthUser> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      return {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName
      };
    } catch (error) {
      console.error('Error signing in:', error);
      throw error;
    }
  }

  // Sign out
  static async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  }

  // Get current user
  static getCurrentUser(): FirebaseUser | null {
    return auth.currentUser;
  }

  // Listen to auth state changes
  static onAuthStateChanged(callback: (user: FirebaseUser | null) => void) {
    return onAuthStateChanged(auth, callback);
  }

  // Get user data from Firestore
  static async getUserData(uid: string): Promise<User | null> {
    try {
      console.log('Getting user data for UID:', uid);
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        const userData = {
          id: userDoc.id,
          ...userDoc.data()
        } as User;
        console.log('User data loaded from Firestore:', userData);
        return userData;
      }
      console.log('User document not found in Firestore');
      return null;
    } catch (error) {
      console.error('Error getting user data:', error);
      throw error;
    }
  }
}

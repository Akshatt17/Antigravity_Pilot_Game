import { collection, addDoc, query, orderBy, limit, getDocs, Timestamp } from 'firebase/firestore';
import { db } from './firebase';

export interface ScoreEntry {
    id: string;
    name: string;
    score: number;
    date: Date;
}

const SCORES_COLLECTION = 'scores';

export const saveScore = async (name: string, score: number) => {
    try {
        await addDoc(collection(db, SCORES_COLLECTION), {
            name,
            score,
            date: Timestamp.now(),
        });
    } catch (error) {
        console.error('Error saving score', error);
    }
};

export const getLeaderboard = async (limitCount = 10): Promise<ScoreEntry[]> => {
    try {
        const q = query(
            collection(db, SCORES_COLLECTION),
            orderBy('score', 'desc'),
            limit(limitCount)
        );

        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            name: doc.data().name as string,
            score: doc.data().score as number,
            date: (doc.data().date as Timestamp).toDate(),
        }));
    } catch (error) {
        console.error('Error fetching leaderboard', error);
        return [];
    }
};

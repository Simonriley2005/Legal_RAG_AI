import {useState, useEffect} from 'react';
import axios from 'axios';
import styles from './styles.module.css';
function Chat() {
    const [query, setQuery] = useState("");
    const [result, setResult] = useState("");
    const [loading, setLoading] = useState(false);
    async function retrieve() {
        try {
            setLoading(true);
            const results = await axios.post("http://localhost:8000/ask", {
                question: query
            });
            
            setResult(results.data.answer);
            setLoading(false);
        } catch(err) {
            console.error(err);
        }
    }
    return (
        <>
        <div className={styles.chat}>
            <h1>Welcome to the Legal Chat assistant!</h1>
            <input type="text" value={query} onChange={(e) => {setQuery(e.target.value)}} placeholder="Type in any legal queries"></input>
            <button onClick={retrieve}>submit</button>
            <p>{loading ? "loading..." : result}</p>
        </div>
        </>);
}

export default Chat;
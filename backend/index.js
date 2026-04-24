const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

const USER_ID = process.env.USER_ID;
const EMAIL_ID = process.env.EMAIL_ID;
const ROLL_NUMBER = process.env.ROLL_NUMBER;
const PORT = process.env.PORT;

const path = require('path');

if (!USER_ID || !EMAIL_ID || !ROLL_NUMBER || !PORT) {
    console.error("Missing ENV:", { USER_ID: !!USER_ID, EMAIL_ID: !!EMAIL_ID, ROLL_NUMBER: !!ROLL_NUMBER, PORT: !!PORT });
    process.exit(1);
}

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../index.html'));
});

app.post('/bfhl', (req, res) => {
    try {
        const { data } = req.body;
        if (!data || !Array.isArray(data)) {
            return res.status(400).json({ is_success: false });
        }

        const validEdges = [];
        const invalid_entries = [];
        const duplicate_edges = [];
        const seen = new Set();
        const parentMap = new Map();
        const adj = {};
        const nodes = new Set();

        data.forEach(item => {
            const val = item.trim();
            const parts = val.split('->');
            
            if (parts.length !== 2 || parts[0].length !== 1 || parts[1].length !== 1 || 
                !/[A-Z]/.test(parts[0]) || !/[A-Z]/.test(parts[1]) || parts[0] === parts[1]) {
                invalid_entries.push(val);
                return;
            }

            const p = parts[0];
            const c = parts[1];
            const key = `${p}->${c}`;

            if (seen.has(key)) {
                if (!duplicate_edges.includes(key)) duplicate_edges.push(key);
                return;
            }
            seen.add(key);

            if (parentMap.has(c)) return;

            parentMap.set(c, p);
            if (!adj[p]) adj[p] = [];
            adj[p].push(c);
            nodes.add(p);
            nodes.add(c);
            validEdges.push({ p, c });
        });

        const visited = new Set();
        const hierarchies = [];

        const allNodesArr = Array.from(nodes).sort();
        
        allNodesArr.forEach(node => {
            if (visited.has(node)) return;

            const component = [];
            const stack = [node];
            const compNodes = new Set();
            
            const q = [node];
            const v = new Set([node]);
            while(q.length > 0) {
                const curr = q.shift();
                compNodes.add(curr);
                
                validEdges.forEach(e => {
                    if (e.p === curr && !v.has(e.c)) { v.add(e.c); q.push(e.c); }
                    if (e.c === curr && !v.has(e.p)) { v.add(e.p); q.push(e.p); }
                });
            }
            
            v.forEach(n => visited.add(n));
            const compNodesArr = Array.from(v).sort();
            
            const roots = compNodesArr.filter(n => !parentMap.has(n));
            
            if (roots.length === 0) {
                hierarchies.push({
                    root: compNodesArr[0],
                    tree: {},
                    has_cycle: true
                });
            } else {
                const root = roots[0];
                const tree = {};
                
                const build = (n) => {
                    const children = (adj[n] || []).sort();
                    const obj = {};
                    let maxD = 0;
                    children.forEach(child => {
                        const { res: childObj, d } = build(child);
                        obj[child] = childObj;
                        if (d > maxD) maxD = d;
                    });
                    return { res: obj, d: maxD + 1 };
                };

                const { res: treeContent, d: depth } = build(root);
                const finalTree = {};
                finalTree[root] = treeContent;
                
                hierarchies.push({
                    root,
                    tree: finalTree,
                    depth
                });
            }
        });

        hierarchies.sort((a, b) => a.root.localeCompare(b.root));

        let maxD = -1;
        let bestRoot = "";
        hierarchies.forEach(h => {
            if (!h.has_cycle) {
                if (h.depth > maxD) {
                    maxD = h.depth;
                    bestRoot = h.root;
                } else if (h.depth === maxD) {
                    if (h.root < bestRoot) bestRoot = h.root;
                }
            }
        });

        res.json({
            user_id: USER_ID,
            email_id: EMAIL_ID,
            college_roll_number: ROLL_NUMBER,
            hierarchies,
            invalid_entries,
            duplicate_edges,
            summary: {
                total_trees: hierarchies.filter(h => !h.has_cycle).length,
                total_cycles: hierarchies.filter(h => h.has_cycle).length,
                largest_tree_root: bestRoot
            }
        });

    } catch (e) {
        res.status(500).json({ is_success: false });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
});

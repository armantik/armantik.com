// Whiteboards for the Basic Data Structures guide: one sketch per structure, from ds.js, the same
// sketches the Java Collections Field Guide shows in its cards.
const { board } = require('./kit');
const { DS } = require('./ds');

const mini = (seed, draw, label) => () => { const b = board(seed, { w: 320, h: 180 }); draw(b); return b.svg(label); };

const boards = {
  array: mini(3101, DS.arrayMemory, 'An array of 7, 2, 9, 4, 9, 1 in one block of memory at addresses 100, 104, 108 and on. a[3] lives at 100 plus 4 times 3, which is 112: one calculation, O(1). Inserting in the middle means shifting everything after it.'),
  dynamic: mini(3102, DS.dynamicArray, 'A dynamic array of capacity 6 holding 3, 8, 5, 1 and 7. Adding at the end is O(1); when it is full, everything is copied into an array 1.5 times as big, which is rare, so add is O(1) on average.'),
  linked: mini(3103, DS.linkedList, 'A doubly linked list: nodes A, B and C, each pointing to the next and the previous node, with head and tail pointers. Adding or removing at either end is O(1); get(i) walks i nodes, O(n).'),
  stack: mini(3104, DS.stack, 'A stack of A, B and C with C on top. push(C) put it on top, and pop() gives C back first: last in, first out. Push, pop and peek are O(1).'),
  queue: mini(3105, DS.ringBuffer, 'A queue in a ring buffer of 8 slots. The head is at slot 6 and the tail at slot 2, and the end wraps round to the start, so adding at the tail and taking from the head are O(1).'),
  hash: mini(3106, (b) => DS.hashTable(b), 'A hash table of 5 buckets. hash(key) % 5 picks the bucket: cat 3 and dog 7 share bucket 1, ant 1 is in bucket 3, bee 5 in bucket 4. Get and put are O(1) on average; over 75% full, the buckets double.'),
  bst: mini(3107, (b) => DS.bst(b, { ask: 'ceiling(17)', answer: '20' }), 'A balanced binary search tree with 20 at the root, 10 and 30 below, and 5, 15, 25 and 40 as red leaves of a red-black tree. Looking for the smallest key at least 17 walks 20, 10, 15 and answers 20. Each step is O(log n).'),
  heap: mini(3108, DS.heap, 'A min heap with 1 at the root, 3 and 5 below it, and 7 and 4 below 3, stored as the array 1, 3, 5, 7, 4. The children of index i are at 2i + 1 and 2i + 2. Peek is O(1); add and remove are O(log n).'),
  graph: mini(3109, DS.graph, 'A graph of A, B, C and D with edges A to B, A to C, B to D and C to D, and its adjacency list: A to B and C, B to A and D, C to A and D, D to B and C. The list takes O(V + E) memory.'),
  trie: mini(3110, DS.trie, 'A trie holding car, cat and dog: c, a, then r and t share the path c a, and d, o, g is its own path. Finding a word takes one step per letter, and the prefix ca leads to car and cat.'),
};

module.exports = { page: 'lab/data-structures.html', boards };

// Whiteboards for the Java Collections Field Guide: a small sketch of the insides in each collection card.
// The page builds its cards in JavaScript, so each drawing sits in a <template data-for="ID"> and the
// card code copies it in. The sketches themselves are in ds.js, shared with the Basic Data Structures guide.
const { board } = require('./kit');
const { DS } = require('./ds');

const mini = (seed, draw, label) => () => { const b = board(seed, { w: 320, h: 180 }); draw(b); return b.svg(label); };

const boards = {
  arraylist: mini(3001, DS.dynamicArray, 'ArrayList: a resizable array of capacity 6 holding 3, 8, 5, 1 and 7. Adding at the end is O(1); when it is full, everything is copied into an array 1.5 times as big, which is rare, so add is O(1) on average.'),
  linkedlist: mini(3002, DS.linkedList, 'LinkedList: nodes A, B and C, each pointing to the next and the previous node, with head and tail pointers. Adding or removing at either end is O(1); get(i) walks i nodes, O(n).'),
  arraydeque: mini(3003, DS.ringBuffer, 'ArrayDeque: a ring buffer of 8 slots. The head is at slot 6 and the tail at slot 2, and the end wraps round to the start, so adding or removing at either end is O(1).'),
  priorityqueue: mini(3004, DS.heap, 'PriorityQueue: a binary min heap with 1 at the root, 3 and 5 below it, and 7 and 4 below 3, stored as the array 1, 3, 5, 7, 4. The children of index i are at 2i + 1 and 2i + 2. Peek is O(1); offer and poll are O(log n).'),
  hashset: mini(3005, (b) => DS.hashTable(b, { set: true }), 'HashSet: an array of 5 buckets. hash(key) % 5 picks the bucket: cat and dog share bucket 1, ant is in bucket 3, bee in bucket 4. Add and contains are O(1) on average. It is a HashMap that keeps only the keys.'),
  linkedhashset: mini(3006, (b) => DS.hashTable(b, { set: true, order: true }), 'LinkedHashSet: the same buckets as a HashSet, plus a linked list through the entries in insertion order: ant, cat, bee, dog.'),
  treeset: mini(3007, (b) => DS.bst(b, { ask: 'ceiling(17)', answer: '20' }), 'TreeSet: a red-black tree with 20 at the root, 10 and 30 below, and 5, 15, 25 and 40 as red leaves. ceiling(17) walks from 20 to 10 to 15 and answers 20. Each step is O(log n).'),
  hashmap: mini(3008, (b) => DS.hashTable(b, { tree: true }), 'HashMap: an array of 5 buckets. hash(key) % 5 picks the bucket: cat 3 and dog 7 share bucket 1, ant 1 is in bucket 3, bee 5 in bucket 4. Get and put are O(1) on average, and a bucket over 8 long becomes a small tree.'),
  linkedhashmap: mini(3009, (b) => DS.hashTable(b, { order: true }), 'LinkedHashMap: the same buckets as a HashMap, plus a linked list through the entries in insertion order: ant, cat, bee, dog. With access order instead, it is an LRU cache.'),
  treemap: mini(3010, (b) => DS.bst(b, { ask: 'floorKey(17)', answer: '15' }), 'TreeMap: a red-black tree of keys with 20 at the root, 10 and 30 below, and 5, 15, 25 and 40 as red leaves. floorKey(17) walks from 20 to 10 to 15 and answers 15. Each step is O(log n).'),
  arrays: mini(3011, DS.counts, 'int array of counts for the letters of banana: a 3, b 1, n 2, everything else 0. count[c minus a]++ uses the letter as the index, with no hashing and no boxing.'),
  enummap: mini(3012, DS.bits, 'EnumSet.of(MON, WED, FRI) as one long with a bit per day: 1 for Monday, Wednesday and Friday. Contains, add and union are bit operations. EnumMap is an array indexed by ordinal.'),
  concurrenthashmap: mini(3013, DS.concurrent, 'ConcurrentHashMap: two threads write to two different buckets at the same time, each locking only its own bucket, while a reader reads without any lock.'),
  blockingqueue: mini(3014, DS.blocking, 'BlockingQueue: a producer, a queue with capacity 3 that is full, and a consumer. put() waits while the queue is full and take() waits while it is empty, so the bound gives back pressure.'),
  cow: mini(3015, DS.copyOnWrite, 'CopyOnWriteArrayList: add(D) copies the old array A, B, C into a new array A, B, C, D. A reader keeps the old snapshot without locking. Each write is O(n), so it suits lists that are read far more than written.'),
  legacy: mini(3016, DS.legacy, 'Stack, Vector and Hashtable lock on every call, even with one thread. Use ArrayDeque, ArrayList and HashMap instead.'),
};

module.exports = { page: 'lab/java-collections.html', boards };

# MC2 Lab 2 - ANSWERS (Visaya, Kael Matthew)

## Part 1 - Design
1. Screens and what they show:
   - **Products:** Product name, category, stock quantity, and price.
   - **Sales:** Customer name, number of items, sale date, and total amount for each sale.
   - **Sale details:** Each item's product name, quantity, unit price, and line total.
2. Collections and subcollections:
   - Top-level collections: `products` and `sales`.
   - Subcollection: `sales/{saleId}/items`, because a sale can have multiple items and the number of items is not fixed.
3. Duplicated fields and why:
   - Copy `productName` and `unitPrice` into each sale item when saving a sale so past receipts keep the exact name and price at the time of purchase even if the product's price or name changes later.
4. Stored totals and why:
   - Store `total` and `itemCount` on each sale document so the Sales list only reads sale documents instead of querying every item in every sale just to compute totals.
5. Reads - Sales list (3 sales): 3 sale documents | Sale details (1 sale with 3 items): 1 sale document + 3 item documents (3 item documents from the `items` subcollection)

## Part 6 - Experiments
E1: Adding a product in one browser window and updating its price in another synced and appeared in both windows almost instantly via the live `onSnapshot` listener.
E2: Editing a product's price updated the Products list, while an already-recorded sale still showed its original price because `unitPrice` was copied into the sale item at checkout so historical receipts stay accurate.
E3: The Sales list with 3 sales reads 3 sale documents, and Sale details for a sale with 3 items reads 3 item documents from the `items` subcollection (1 sale document + 3 item documents); storing `total` on each sale avoids reading all item documents for every sale when loading the Sales list.
E4: Deleting a sale from the Sale details screen removed the sale document while its `items` subcollection documents remained in Firestore because deleting a document does not automatically delete its subcollections.
E5: Saving a product with an empty category while `category` was set to `p.category.trim() || undefined` prevented the document from saving to Firestore (Firestore rejects `undefined` field values, such as `Unsupported field value: undefined`); to avoid this, use a defined value like `''` or `null` instead of `undefined`, and restore `category: p.category.trim()`.
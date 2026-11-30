import { useState, useRef, useEffect } from 'react';
import { Modal, Toast } from 'tatami-a11y';
import { tatami } from 'tatami-a11y/adapters/tatami.js';
import { BOOKS } from './data';
import './App.css';

function App() {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Cart Modal refs
  const cartTriggerRef = useRef(null);
  const cartModalRef = useRef(null);
  const cartBackdropRef = useRef(null);
  const modalCtrlRef = useRef(null);

  // Setup cart modal
  useEffect(() => {
    if (cartTriggerRef.current && cartModalRef.current && cartBackdropRef.current) {
      modalCtrlRef.current = tatami(Modal, {
        trigger: cartTriggerRef.current,
        modal: cartModalRef.current,
        backdrop: cartBackdropRef.current,
        onOpen: () => setIsCartOpen(true),
        onClose: () => setIsCartOpen(false),
      });
    }

    return () => modalCtrlRef.current?.destroy();
  }, []);

  // Cart operations
  const addToCart = (book) => {
    const existing = cart.find(item => item.id === book.id);

    if (existing) {
      setCart(cart.map(item =>
        item.id === book.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
      Toast.show(`Added another "${book.title}" to cart`, { variant: 'success' });
    } else {
      setCart([...cart, { ...book, quantity: 1 }]);
      Toast.show(`Added "${book.title}" to cart`, { variant: 'success' });
    }
  };

  const removeFromCart = (bookId) => {
    const book = cart.find(item => item.id === bookId);
    setCart(cart.filter(item => item.id !== bookId));
    if (book) {
      Toast.show(`Removed "${book.title}" from cart`, { variant: 'info' });
    }
  };

  const updateQuantity = (bookId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(bookId);
      return;
    }

    setCart(cart.map(item =>
      item.id === bookId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const checkout = () => {
    if (cart.length === 0) return;

    Toast.show(`Order placed! ${cart.length} item${cart.length === 1 ? '' : 's'} purchased.`, { variant: 'success' });
    setCart([]);
    modalCtrlRef.current?.close();
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="app">
      <header className="header">
        <h1>📚 Book Store</h1>
        <p>Accessible e-commerce with tatami-a11y</p>

        <button
          ref={cartTriggerRef}
          className="cart-button"
          aria-label={`Shopping cart, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
        >
          🛒 Cart ({totalItems})
        </button>
      </header>

      <main className="main">
        <h2>Featured Books</h2>

        <div className="product-grid" role="list">
          {BOOKS.map(book => (
            <article key={book.id} className="product-card" role="listitem">
              <div className="product-image" aria-label={book.title}>
                {book.emoji}
              </div>

              <div className="product-info">
                <h3>{book.title}</h3>
                <p className="product-author">by {book.author}</p>
                <p className="product-description">{book.description}</p>

                <div className="product-footer">
                  <span className="product-price" aria-label={`Price: ${book.price} dollars`}>
                    ${book.price.toFixed(2)}
                  </span>

                  <button
                    className="add-to-cart-btn"
                    onClick={() => addToCart(book)}
                    aria-label={`Add ${book.title} to cart`}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Cart Modal Backdrop */}
      <div
        ref={cartBackdropRef}
        className="modal-backdrop"
        aria-hidden={!isCartOpen}
      />

      {/* Cart Modal */}
      <div
        ref={cartModalRef}
        className="cart-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        aria-hidden={!isCartOpen}
      >
        <div className="cart-header">
          <h2 id="cart-title">Shopping Cart</h2>
          <button
            className="close-button"
            onClick={() => modalCtrlRef.current?.close()}
            aria-label="Close cart"
          >
            ✕
          </button>
        </div>

        <div className="cart-content">
          {cart.length === 0 ? (
            <p className="cart-empty">Your cart is empty</p>
          ) : (
            <>
              <ul className="cart-items" role="list">
                {cart.map(item => (
                  <li key={item.id} className="cart-item">
                    <div className="cart-item-emoji">{item.emoji}</div>

                    <div className="cart-item-info">
                      <h3>{item.title}</h3>
                      <p className="cart-item-author">{item.author}</p>
                      <p className="cart-item-price">${item.price.toFixed(2)} each</p>
                    </div>

                    <div className="cart-item-controls">
                      <label htmlFor={`qty-${item.id}`} className="sr-only">
                        Quantity for {item.title}
                      </label>
                      <input
                        id={`qty-${item.id}`}
                        type="number"
                        min="0"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 0)}
                        className="quantity-input"
                        aria-label={`Quantity: ${item.quantity}`}
                      />

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="remove-button"
                        aria-label={`Remove ${item.title} from cart`}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="cart-summary">
                <div className="cart-total">
                  <span>Total:</span>
                  <strong aria-label={`Total price: ${totalPrice.toFixed(2)} dollars`}>
                    ${totalPrice.toFixed(2)}
                  </strong>
                </div>

                <button
                  onClick={checkout}
                  className="checkout-button"
                  aria-label={`Checkout ${totalItems} item${totalItems === 1 ? '' : 's'}`}
                >
                  Checkout ({totalItems} item{totalItems === 1 ? '' : 's'})
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <footer className="footer">
        <p>Built with <a href="https://github.com/chejholloway/tatami-a11y">tatami-a11y</a></p>
      </footer>
    </div>
  );
}

export default App;

/**
 *
 * Homepage
 *
 */

import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';

import actions from '../../actions';
import ProductList from '../../components/Store/ProductList';
import LoadingIndicator from '../../components/Common/LoadingIndicator';

const GROCERY_CATEGORIES = [
  'Fruits & Vegetables',
  'Grocery',
  'Masala & Dry Fruits',
  'Sweet Cravings',
  'Frozen Food & Ice Creams',
  'Baby Food',
  'Dairy, Bread & Eggs',
  'Cold Drinks & Juices',
  'Snacks',
  'Meats, Fish & Eggs',
  'Breakfast & Sauces',
  'Tea, Coffee & More',
  'Biscuits',
  'Makeup & Beauty',
  'Bath & Body',
  'Cleaning Essentials',
  'Home Needs',
  'Electricals & Accessories',
  'Hygiene & Grooming',
  'Health & Baby Care',
  'Homegrown Brands',
  'Paan Corner'
];

class Homepage extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = { showAllCategories: false };
  }

  componentDidMount() {
    this.props.fetchStoreCategories();
    this.props.filterProducts();
  }

  getCategoryEmoji(category) {
    const name = String(category.name || '').toLowerCase();
    if (/masala|dry fruit/.test(name)) return '🥜';
    if (/meat|fish/.test(name)) return '🍗';
    if (/hygiene|groom/.test(name)) return '🪒';
    if (/health|baby care/.test(name)) return '💊';
    if (/fruit|vegetable/.test(name)) return '🍎';
    if (/grocery/.test(name)) return '🧺';
    if (/sweet|craving/.test(name)) return '🍬';
    if (/frozen|ice cream/.test(name)) return '🍦';
    if (/baby food/.test(name)) return '🍼';
    if (/dairy|bread|egg/.test(name)) return '🥛';
    if (/cold drink|juice/.test(name)) return '🥤';
    if (/snack/.test(name)) return '🍿';
    if (/meat|fish/.test(name)) return '🍗';
    if (/breakfast|sauce/.test(name)) return '🍳';
    if (/tea|coffee/.test(name)) return '☕';
    if (/biscuit/.test(name)) return '🍪';
    if (/makeup|beauty/.test(name)) return '💄';
    if (/bath|body/.test(name)) return '🧴';
    if (/clean/.test(name)) return '🧹';
    if (/home need/.test(name)) return '🏠';
    if (/electrical|accessory/.test(name)) return '🔌';
    if (/hygiene|groom/.test(name)) return '🪒';
    if (/health|baby care/.test(name)) return '💊';
    if (/homegrown/.test(name)) return '🌱';
    if (/paan/.test(name)) return '🌿';
    return '🛍️';
  }

  render() {
    const {
      categories = [],
      products = [],
      isLoading,
      authenticated
    } = this.props;

    const categoryItems = GROCERY_CATEGORIES.map(name => {
      const category = categories.find(
        item => String(item.name || '').trim().toLowerCase() === name.toLowerCase()
      );
      if (category) return category;

      return {
        _id: `demo-${name}`,
        name,
        slug: name
          .toLowerCase()
          .replace(/&/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
      };
    });
    const dealProducts = products.slice(0, 4);
    const discounts = [40, 50, 33, 36];
    const visibleCategories = this.state.showAllCategories
      ? categoryItems
      : categoryItems.slice(0, 10);

    return (
      <div className='homepage grocery-home'>
        <header className='grocery-header'>
          <div className='grocery-brand-row'>
            <Link to='/' className='grocery-logo'>Shop Easy</Link>
            <button type='button' className='grocery-location'>
              <i className='fa fa-map-marker' />
              <span><strong>Bengaluru</strong><small>Deliver in 10 mins</small></span>
              <i className='fa fa-angle-down' />
            </button>
          </div>
          <Link to='/shop' className='grocery-search'>
            <i className='fa fa-search' />
            <span>Search for atta, milk, snacks...</span>
          </Link>
        </header>

        <section className='grocery-promo'>
          <div className='grocery-promo-copy'>
            <p>Fresh picks, everyday low prices</p>
            <h1>Up to <strong>60%</strong> OFF</h1>
            <span>on your everyday essentials</span>
            <Link to='/shop'>Shop Now <i className='fa fa-arrow-right' /></Link>
          </div>
          <div className='grocery-promo-bag'>
            <span className='grocery-bag-leaf'>🌿</span>
            <div className='grocery-bag'>
              <span>🥬</span><span>🥛</span><span>🍪</span>
              <strong>Shop Easy</strong>
            </div>
          </div>
        </section>

        <section className='grocery-categories' aria-label='Shop categories'>
          {visibleCategories.map(category => (
            <Link
              key={category._id}
              to={`/shop/category/${category.slug}`}
              className='grocery-category'
            >
              <span>{this.getCategoryEmoji(category)}</span>
              <strong>{category.name}</strong>
            </Link>
          ))}
          <button
            type='button'
            className='grocery-category grocery-category-more'
            aria-expanded={this.state.showAllCategories}
            onClick={() =>
              this.setState(({ showAllCategories }) => ({
                showAllCategories: !showAllCategories
              }))
            }
          >
            <span className='grocery-more-icon'>
              <i
                className={`fa ${
                  this.state.showAllCategories ? 'fa-angle-up' : 'fa-th-large'
                }`}
              />
            </span>
            <strong>{this.state.showAllCategories ? 'Show less' : 'More'}</strong>
          </button>
        </section>

        <section className='grocery-delivery'>
          <i className='fa fa-bolt' />
          <span><strong>Delivery in 10 mins</strong><small>Freshness. Guaranteed.</small></span>
          <div className='grocery-scooter'>🛵</div>
        </section>

        <section className='grocery-deals'>
          <div className='grocery-section-title'>
            <h2>Top Deals</h2>
            <Link to='/shop'>View all <i className='fa fa-angle-right' /></Link>
          </div>
          {isLoading && <LoadingIndicator />}
          {!isLoading && (
            <div className='grocery-deal-grid'>
              {dealProducts.map((product, index) => (
                <Link
                  key={product._id}
                  to={`/product/${product.slug}`}
                  className='grocery-deal-card'
                >
                  <span className='grocery-discount'>{discounts[index]}% OFF</span>
                  <div className='grocery-deal-image'>
                    <img src={product.imageUrl || '/images/placeholder-image.png'} alt='' />
                  </div>
                  <strong>{product.name}</strong>
                  <div className='grocery-deal-footer'>
                    <span><b>₹{product.price}</b><del>₹{Math.round(product.price * 1.35)}</del></span>
                    <button type='button' aria-label={`Add ${product.name}`}>
                      <i className='fa fa-plus' />
                    </button>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className='grocery-pass'>
          <span className='grocery-pass-crown'>👑</span>
          <div><strong>Shop Easy Pass</strong><small>Free delivery, extra savings!</small></div>
          <Link to='/shop'>Know More <i className='fa fa-angle-right' /></Link>
        </section>

      </div>
    );
  }
}

const mapStateToProps = state => ({
  categories: state.category.storeCategories,
  products: state.product.storeProducts,
  isLoading: state.product.isLoading,
  authenticated: state.authentication.authenticated
});

export default connect(mapStateToProps, actions)(Homepage);

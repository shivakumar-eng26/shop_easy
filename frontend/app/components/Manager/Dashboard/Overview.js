import React from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

import { API_URL } from '../../../constants';

const quickActions = [
  {
    title: 'Add a product',
    description: 'Bring something new to your store.',
    to: '/dashboard/product/add',
    icon: 'fa-cube'
  },
  {
    title: 'Review orders',
    description: 'Keep customer orders moving.',
    to: '/dashboard/orders',
    icon: 'fa-shopping-bag'
  },
  {
    title: 'Manage categories',
    description: 'Keep your collections organized.',
    to: '/dashboard/category',
    icon: 'fa-th-large'
  },
  {
    title: 'Manage customers',
    description: 'See who is shopping with you.',
    to: '/dashboard/users',
    icon: 'fa-users'
  }
];

class Overview extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      error: null,
      stats: null
    };
  }

  componentDidMount() {
    this.isOverviewMounted = true;
    this.loadStats();
  }

  componentWillUnmount() {
    this.isOverviewMounted = false;
  }

  loadStats() {
    this.setState({ loading: true, error: null });

    return Promise.all([
      axios.get(`${API_URL}/product/list`, {
        params: { sortOrder: { _id: -1 }, limit: 1 }
      }),
      axios.get(`${API_URL}/category/list`),
      axios.get(`${API_URL}/brand/list`),
      axios.get(`${API_URL}/order`, { params: { page: 1, limit: 1 } })
    ])
      .then(([products, categories, brands, orders]) => {
        if (!this.isOverviewMounted) return;

        this.setState({
          stats: [
            {
              label: 'Products',
              value: products.data.count,
              icon: 'fa-cube',
              tone: 'mint',
              to: '/dashboard/product'
            },
            {
              label: 'Categories',
              value: categories.data.categories.length,
              icon: 'fa-th-large',
              tone: 'lavender',
              to: '/dashboard/category'
            },
            {
              label: 'Brands',
              value: brands.data.brands.length,
              icon: 'fa-tags',
              tone: 'peach',
              to: '/dashboard/brand'
            },
            {
              label: 'Orders',
              value: orders.data.count,
              icon: 'fa-shopping-bag',
              tone: 'blue',
              to: '/dashboard/orders'
            }
          ]
        });
      })
      .catch(error => {
        if (!this.isOverviewMounted) return;

        const message =
          error.response?.data?.error ||
          'We could not load your store summary. Please try again.';
        this.setState({ error: message });
      })
      .then(() => {
        if (this.isOverviewMounted) this.setState({ loading: false });
      });
  }

  render() {
    const { user } = this.props;
    const { loading, error, stats } = this.state;

    return (
      <div className='dashboard-overview'>
        <section className='dashboard-welcome'>
          <div>
            <p className='dashboard-eyebrow'>YOUR STORE, AT A GLANCE</p>
            <h1>Welcome back, {user.firstName || 'Admin'}.</h1>
            <p>Everything you need to keep your store moving is right here.</p>
          </div>
          <Link to='/dashboard/product/add' className='dashboard-primary-link'>
            <i className='fa fa-plus' /> Add a product
          </Link>
          <span className='dashboard-welcome-shape' />
        </section>

        <div className='dashboard-section-heading'>
          <div>
            <h2>Store overview</h2>
            <p>Your current catalog and order totals</p>
          </div>
        </div>

        {loading && (
          <div className='dashboard-summary-message' aria-live='polite'>
            Loading your store summary…
          </div>
        )}

        {error && (
          <div className='dashboard-summary-error' role='alert'>
            <span>{error}</span>
            <button type='button' onClick={() => this.loadStats()}>
              Try again
            </button>
          </div>
        )}

        {!loading && stats && (
          <div className='dashboard-stats-grid'>
            {stats.map(stat => (
              <Link
                key={stat.label}
                to={stat.to}
                className='dashboard-stat-card'
              >
                <span className={`dashboard-stat-icon ${stat.tone}`}>
                  <i className={`fa ${stat.icon}`} aria-hidden='true' />
                </span>
                <span className='dashboard-stat-copy'>
                  <span>{stat.label}</span>
                  <strong>{Number(stat.value).toLocaleString()}</strong>
                </span>
                <i className='fa fa-arrow-right dashboard-stat-arrow' />
              </Link>
            ))}
          </div>
        )}

        <div className='dashboard-section-heading dashboard-actions-heading'>
          <div>
            <h2>Quick actions</h2>
            <p>Jump straight into the work that matters</p>
          </div>
        </div>

        <div className='dashboard-actions-grid'>
          {quickActions.map(action => (
            <Link
              key={action.title}
              to={action.to}
              className='dashboard-action-card'
            >
              <span className='dashboard-action-icon'>
                <i className={`fa ${action.icon}`} aria-hidden='true' />
              </span>
              <strong>{action.title}</strong>
              <span>{action.description}</span>
              <i className='fa fa-arrow-right dashboard-action-arrow' />
            </Link>
          ))}
        </div>
      </div>
    );
  }
}

export default Overview;

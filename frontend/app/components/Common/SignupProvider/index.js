/**
 *
 * SignupProvider
 *
 */

import React from 'react';
import axios from 'axios';

import { GoogleIcon, FacebookIcon } from '../Icon';
import { API_URL } from '../../../constants';

class SignupProvider extends React.Component {
  state = {
    google: false,
    facebook: false,
    loaded: false
  };

  componentDidMount() {
    axios
      .get(`${API_URL}/auth/providers`)
      .then(response => {
        this.setState({ ...response.data, loaded: true });
      })
      .catch(() => {
        this.setState({ loaded: true });
      });
  }

  renderProvider(name, label, Icon) {
    const isEnabled = this.state[name];
    const providerClass = `${name}-btn mb-2`;

    if (!this.state.loaded) {
      return null;
    }

    if (!isEnabled) {
      return (
        <span className={`${providerClass} disabled`}>
          <Icon />
          <span className='btn-text'>{label} unavailable</span>
        </span>
      );
    }

    return (
      <a href={`${API_URL}/auth/${name}`} className={providerClass}>
        <Icon />
        <span className='btn-text'>{label}</span>
      </a>
    );
  }

  render() {
    return (
      <div className='signup-provider'>
        {this.renderProvider('google', 'Login with Google', GoogleIcon)}
        {this.renderProvider('facebook', 'Login with Facebook', FacebookIcon)}
      </div>
    );
  }
}

export default SignupProvider;

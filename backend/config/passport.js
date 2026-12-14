const passport = require('passport');
const JwtStrategy = require('passport-jwt').Strategy;
const GoogleStrategy = require('passport-google-oauth2').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const { mongoose } = require('../../database/connection');

const keys = require('./keys');
const { EMAIL_PROVIDER } = require('../../database/constants');

const { google, facebook } = keys;

const User = mongoose.model('User');
const secret = keys.jwt.secret;

const opts = {};
opts.jwtFromRequest = ExtractJwt.fromAuthHeaderAsBearerToken();
opts.secretOrKey = secret;

passport.use(
  new JwtStrategy(opts, (payload, done) => {
    User.findById(payload.id)
      .then(user => {
        if (user) {
          return done(null, user);
        }

        return done(null, false);
      })
      .catch(err => {
        return done(err, false);
      });
  })
);

module.exports = async app => {
  app.use(passport.initialize());

  await googleAuth();
  await facebookAuth();
};

const googleAuth = async () => {
  if (!google.clientID || !google.clientSecret || !google.callbackURL) {
    console.log('Missing Google OAuth keys');
    return;
  }

  try {
    passport.use(
      new GoogleStrategy(
        {
          clientID: google.clientID,
          clientSecret: google.clientSecret,
          callbackURL: google.callbackURL
        },
        (accessToken, refreshToken, profile, done) => {
          User.findOne({ email: profile.email })
            .then(user => {
              if (user) {
                return done(null, user);
              }

              const name = (profile.displayName || '').split(' ');
              const email = profile.email || null;

              const newUser = new User({
                provider: EMAIL_PROVIDER.Google,
                googleId: profile.id,
                email,
                firstName: name[0],
                lastName: name.slice(1).join(' '),
                avatar: profile.picture || null,
                password: null
              });

              newUser.save((err, user) => {
                if (err) {
                  return done(err, false);
                }

                return done(null, user);
              });
            })
            .catch(err => {
              return done(err, false);
            });
        }
      )
    );
  } catch (error) {
    console.log('Unable to configure Google OAuth:', error.message);
  }
};

const facebookAuth = async () => {
  if (!facebook.clientID || !facebook.clientSecret || !facebook.callbackURL) {
    console.log('Missing Facebook OAuth keys');
    return;
  }

  try {
    passport.use(
      new FacebookStrategy(
        {
          clientID: facebook.clientID,
          clientSecret: facebook.clientSecret,
          callbackURL: facebook.callbackURL,
          profileFields: [
            'id',
            'displayName',
            'name',
            'emails',
            'picture.type(large)'
          ]
        },
        (accessToken, refreshToken, profile, done) => {
          User.findOne({ facebookId: profile.id })
            .then(user => {
              if (user) {
                return done(null, user);
              }

              const givenName =
                profile.name && profile.name.givenName
                  ? profile.name.givenName
                  : '';
              const familyName =
                profile.name && profile.name.familyName
                  ? profile.name.familyName
                  : '';

              const newUser = new User({
                provider: EMAIL_PROVIDER.Facebook,
                facebookId: profile.id,
                email: profile.emails ? profile.emails[0].value : null,
                firstName: givenName,
                lastName: familyName,
                avatar:
                  profile.photos && profile.photos[0]
                    ? profile.photos[0].value
                    : null,
                password: null
              });

              newUser.save((err, user) => {
                if (err) {
                  return done(err, false);
                }

                return done(null, user);
              });
            })
            .catch(err => {
              return done(err, false);
            });
        }
      )
    );
  } catch (error) {
    console.log('Missing facebook keys');
  }
};

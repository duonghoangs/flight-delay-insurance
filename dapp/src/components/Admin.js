// src/components/Admin.js
import React, { useState } from 'react';
import {
  Container,
  Grid,
  Header,
  Divider,
  Segment,
  Icon,
  Statistic,
  Label,
} from 'semantic-ui-react';
import ChangeFlightStatusForm from './ChangeFlightStatusForm';
import contract from '../services/contract';

// Palette
const COLOR_BG_LIGHT = '#bcfefe';
const COLOR_PRIMARY = '#2d99ae';
const COLOR_TEXT_MAIN = '#305669';

const Admin = ({
  setErrorMessage,
  setInfoMessage,
  registeredFlights,
  fundedAirlines,
  admin, // hiện tại chưa dùng, vẫn giữ để tương thích props
}) => {
  const [loading, setLoading] = useState(false);
  const [airlineAddress, setAirlineAddress] = useState('');
  const [airlineAddressError, setAirlineAddressError] = useState(null);

  const [flightName, setFlightName] = useState('');
  const [flightNameError, setFlightNameError] = useState(null);

  const [flights, setFlights] = useState([]);
  const [flightTime, setFlightTime] = useState('');

  const [flightStatus, setFlightStatus] = useState('');
  const [flightStatusError, setFlightStatusError] = useState(null);

  const [requester, setRequester] = useState('');
  const [requesterError, setRequesterError] = useState(null);

  // ===== Handlers =====
  const handleFlightNameChange = (e, { value }) => {
    setFlightName(value);
    setFlightTime(getTimeFor(value));
  };

  const handleFlightStatusChange = (e, { value }) => setFlightStatus(value);

  const handleRequesterChange = (event, { value }) => setRequester(value);

  const handleAirlineAddressChange = (e, { value }) => {
    setAirlineAddress(value);
    setFlights(flightsFor(value));
  };

  const timestampToDate = (timestamp) =>
    new Date(Number(timestamp) * 1000).toLocaleString();

  const getTimeFor = (flight) => {
    const fl = flights.find(function (f) {
      return f.name === flight;
    });
    return timestampToDate(fl ? fl.timestamp : '');
  };

  const onAirlineAddressError = () => {
    setAirlineAddressError(
      'Must provide a valid (registered and funded) airline'
    );
    setTimeout(function () {
      setAirlineAddressError(null);
    }, 3000);
  };

  const onFlightStatusError = () => {
    setFlightStatusError('Must set a valid flight status');
    setTimeout(function () {
      setFlightStatusError(null);
    }, 3000);
  };

  const onRequesterErrror = () => {
    setRequesterError('Must provided a valid requester (a funded airline)');
    setTimeout(function () {
      setRequesterError(null);
    }, 3000);
  };

  const onFlightNameError = () => {
    setFlightNameError('Must provide a valid (registered) flight name');
    setTimeout(function () {
      setFlightNameError(null);
    }, 3000);
  };

  const clearFormFields = () => {
    setAirlineAddressError(null);
    setFlightNameError(null);
    setFlightStatusError(null);
    setRequesterError(null);

    setAirlineAddress('');
    setFlightName('');
    setFlightStatus('');
    setRequester('');
    setFlightTime('');
    setLoading(false);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);

      // (vẫn giữ đơn giản – không thêm validate phức tạp để tránh ảnh hưởng logic cũ)
      const flight = flightFor(airlineAddress, flightName);

      console.log(
        'in changeFlightStatus submit...',
        flight.airline,
        flight.name,
        flight.timestamp,
        flightStatus,
        requester
      );

      const status = await contract.setFlightStatus(
        flight.airline,
        flight.name,
        flight.timestamp,
        flightStatus,
        requester
      );

      console.log('changeFlightStatus status:', status);

      clearFormFields();
      setInfoMessage(
        'Flight status change request for ' + flightName + ' submitted successfully.'
      );
      setLoading(false);
    } catch (error) {
      setErrorMessage(error.message);
      console.error(error);
      clearFormFields();
    }
  };

  const airlinesForRegisteredFlights = () => {
    const airlines = registeredFlights.map(function (fl) {
      return fl.airline;
    });
    return [...new Set(airlines)];
  };

  const flightsFor = (airline) => {
    const fls = registeredFlights.filter(function (f) {
      return f.airline === airline;
    });
    return fls;
  };

  const flightFor = (airline, flight) => {
    const fls = flightsFor(airline);
    return fls.find(function (fl) {
      return fl.name === flight;
    });
  };

  const renderForm = () => {
    if (registeredFlights.length < 1) {
      return (
        <Container text>
          <p style={{ color: COLOR_TEXT_MAIN, opacity: 0.8 }}>
            There are no registered flights yet. Please register and fund at
            least one airline and flight before using the admin console.
          </p>
        </Container>
      );
    }

    return (
      <ChangeFlightStatusForm
        laading={loading}
        onSubmit={onSubmit}
        airlines={airlinesForRegisteredFlights()}
        airlineAddress={airlineAddress}
        onAirlineAddressError={airlineAddressError}
        handleAirlineAddressChange={handleAirlineAddressChange}
        flights={flights.map(function (fl) {
          return fl.name;
        })}
        flightName={flightName}
        onFlightNameError={flightNameError}
        handleFlightNameChange={handleFlightNameChange}
        flightTime={flightTime}
        flightStatus={flightStatus}
        handleFlightStatusChange={handleFlightStatusChange}
        onFlightStatusError={flightStatusError}
        requester={requester}
        handleRequesterChange={handleRequesterChange}
        onRequesterErrror={onRequesterErrror}
        fundedAirlines={fundedAirlines}
      />
    );
  };

  // ====== DASHBOARD DATA ======
  const totalFlights = registeredFlights.length;
  const totalFundedAirlines = fundedAirlines.length;
  const distinctAirlinesWithFlights = new Set(
    registeredFlights.map(function (f) {
      return f.airline;
    })
  ).size;

  // ====== MAIN RENDER ======
  return (
    <Container
      style={{
        marginTop: '2.7rem',
        marginBottom: '3.5rem',
        maxWidth: 1160,
      }}
    >
      {/* Header + intro (sync với Airline style) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 16,
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          marginBottom: '1.6rem',
        }}
      >
        <div>
          <Label
            basic
            size="tiny"
            style={{
              borderRadius: 999,
              borderColor: COLOR_PRIMARY,
              color: COLOR_PRIMARY,
              textTransform: 'uppercase',
              letterSpacing: 1.5,
              fontWeight: 600,
              marginBottom: 6,
            }}
          >
            Protocol Control
          </Label>
          <Header
            as="h2"
            content="Admin Console"
            style={{
              color: COLOR_TEXT_MAIN,
              marginBottom: 0,
            }}
          />
          <Header.Subheader
            style={{
              color: COLOR_TEXT_MAIN,
              opacity: 0.82,
              marginTop: 4,
              maxWidth: 540,
            }}
          >
            Operate the on-chain control plane for flight status updates and
            claims resolution across the flight delay insurance network.
          </Header.Subheader>
        </div>

        {/* Workflow text bên phải */}
        <div
          style={{
            fontSize: 11.5,
            color: COLOR_TEXT_MAIN,
            opacity: 0.9,
            maxWidth: 360,
          }}
        >
          <div
            style={{
              fontWeight: 600,
              marginBottom: 4,
              textAlign: 'right',
            }}
          >
            Governance workflow
          </div>
          <div style={{ textAlign: 'right', lineHeight: 1.5 }}>
            <div>
              <b>1.</b> Oracles or internal logic detect actual flight outcome.
            </div>
            <div>
              <b>2.</b> Admin sets the canonical on-chain flight status here.
            </div>
            <div>
              <b>3.</b> Smart contracts recompute customer credit balances and
              payouts automatically.
            </div>
          </div>
        </div>
      </div>

      {/* DASHBOARD SECTION – 3 cards snapshot (funded, flights, airlines) */}
      <Grid
        stackable
        columns={3}
        style={{ marginBottom: '1.8rem' }}
      >
        <Grid.Column>
          <Segment
            raised
            style={{
              background: '#ffffff',
              borderRadius: 16,
              boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
              padding: '1.2rem 1.3rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 4,
              }}
            >
              <Icon
                name="plane"
                size="large"
                style={{ color: COLOR_PRIMARY }}
              />
              <Header
                as="h4"
                style={{ color: COLOR_TEXT_MAIN, margin: 0 }}
              >
                Funded airlines
              </Header>
            </div>
            <Statistic size="tiny">
              <Statistic.Value
                style={{ fontSize: 24, color: COLOR_TEXT_MAIN }}
              >
                {totalFundedAirlines}
              </Statistic.Value>
              <Statistic.Label
                style={{
                  fontSize: 11,
                  color: COLOR_TEXT_MAIN,
                  opacity: 0.7,
                }}
              >
                Eligible to participate in status changes and sales.
              </Statistic.Label>
            </Statistic>
          </Segment>
        </Grid.Column>

        <Grid.Column>
          <Segment
            raised
            style={{
              background: '#ffffff',
              borderRadius: 16,
              boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
              padding: '1.2rem 1.3rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 4,
              }}
            >
              <Icon
                name="calendar check"
                size="large"
                style={{ color: COLOR_PRIMARY }}
              />
              <Header
                as="h4"
                style={{ color: COLOR_TEXT_MAIN, margin: 0 }}
              >
                Registered flights
              </Header>
            </div>
            <Statistic size="tiny">
              <Statistic.Value
                style={{ fontSize: 24, color: COLOR_TEXT_MAIN }}
              >
                {totalFlights}
              </Statistic.Value>
              <Statistic.Label
                style={{
                  fontSize: 11,
                  color: COLOR_TEXT_MAIN,
                  opacity: 0.7,
                }}
              >
                Flights currently managed by the protocol.
              </Statistic.Label>
            </Statistic>
          </Segment>
        </Grid.Column>

        <Grid.Column>
          <Segment
            raised
            style={{
              background: '#ffffff',
              borderRadius: 16,
              boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
              padding: '1.2rem 1.3rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 4,
              }}
            >
              <Icon
                name="signal"
                size="large"
                style={{ color: COLOR_PRIMARY }}
              />
              <Header
                as="h4"
                style={{ color: COLOR_TEXT_MAIN, margin: 0 }}
              >
                Airlines with flights
              </Header>
            </div>
            <Statistic size="tiny">
              <Statistic.Value
                style={{ fontSize: 24, color: COLOR_TEXT_MAIN }}
              >
                {distinctAirlinesWithFlights}
              </Statistic.Value>
              <Statistic.Label
                style={{
                  fontSize: 11,
                  color: COLOR_TEXT_MAIN,
                  opacity: 0.7,
                }}
              >
                Distinct carriers with at least one registered route.
              </Statistic.Label>
            </Statistic>
          </Segment>
        </Grid.Column>
      </Grid>

      <Divider />

      {/* FORM SECTION – giống style Airline / Insurance */}
      <Grid columns={2} stackable>
        {/* Left: form */}
        <Grid.Column width={10}>
          <Segment
            raised
            style={{
              background:
                'linear-gradient(135deg, #ffffff 0%, #f4feff 100%)',
              borderRadius: 20,
              borderTop: '5px solid ' + COLOR_PRIMARY,
              boxShadow: '0 18px 48px rgba(0,0,0,0.12)',
              padding: '1.9rem 2.1rem',
            }}
          >
            <Header
              as="h3"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.8rem' }}
            >
              Change flight status
            </Header>
            <p
              style={{
                fontSize: 12,
                color: COLOR_TEXT_MAIN,
                opacity: 0.8,
                marginBottom: '1.1rem',
              }}
            >
              Select a funded airline, one of its registered flights and the
              appropriate status code. The smart contract will recompute
              customer credits for all associated insurance policies.
            </p>
            {renderForm()}
          </Segment>
        </Grid.Column>

        {/* Right: hướng dẫn / notes */}
        <Grid.Column width={6}>
          <Segment
            style={{
              background: COLOR_BG_LIGHT,
              borderRadius: 20,
              boxShadow: '0 12px 34px rgba(0,0,0,0.08)',
              padding: '1.6rem 1.7rem',
            }}
          >
            <Header
              as="h4"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.5rem' }}
            >
              Role of the admin
            </Header>
            <p style={{ fontSize: 13, color: COLOR_TEXT_MAIN }}>
              <Icon name="check circle" /> Acts as a governance layer on top of
              the oracle results when manual overrides are required. <br />
              <Icon name="check circle" /> Ensures that only <b>funded</b>{' '}
              airlines are used when changing flight status. <br />
              <Icon name="check circle" /> Keeps the global protocol state
              aligned with the real-world flight outcomes.
            </p>
          </Segment>

          <Segment
            style={{
              marginTop: '1rem',
              borderRadius: 20,
              boxShadow: '0 8px 24px rgba(0,0,0,0.04)',
              padding: '1.1rem 1.3rem',
              background: '#ffffff',
            }}
          >
            <Header
              as="h5"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: 8 }}
            >
              Status guidelines
            </Header>
            <ul
              style={{
                listStyle: 'disc',
                paddingLeft: '1.2rem',
                margin: 0,
                fontSize: 12,
                color: COLOR_TEXT_MAIN,
                opacity: 0.9,
                lineHeight: 1.5,
              }}
            >
              <li>
                Only valid status codes (as defined in the contract) should be
                used.
              </li>
              <li>
                Once a final delay status is confirmed, changing it again may
                impact payouts and should be done with care.
              </li>
              <li>
                For regular operation, status changes should be triggered by the
                oracle flow instead of manual admin input.
              </li>
            </ul>
          </Segment>
        </Grid.Column>
      </Grid>
    </Container>
  );
};

export default Admin;

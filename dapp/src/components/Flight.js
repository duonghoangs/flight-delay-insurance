// src/components/Flight.js
import React, { useState, useMemo } from 'react';
import RegisterFlightForm from './RegisterFlightForm';
import {
  Container,
  Grid,
  Header,
  Segment,
  Label,
  Icon,
} from 'semantic-ui-react';
import { Table as FlightsTable } from './Table';
import moment from 'moment';
import contract from '../services/contract';

// Palette giống các file khác
const COLOR_BG_LIGHT = '#bcfefe';
const COLOR_PRIMARY = '#2d99ae';
const COLOR_TEXT_MAIN = '#305669';
const COLOR_DARK = '#0c5776';

const Flight = ({
  setErrorMessage,
  setInfoMessage,
  airlines,
  registeredFlights,
}) => {
  const [loading, setLoading] = useState(false);
  const [airlineAddress, setAirlineAddress] = useState('');
  const [flightName, setFlightName] = useState('');
  const [airlineAddressError, setAirlineAddressError] = useState(null);
  const [dateError, setDateError] = useState(null);
  const [date, setDate] = useState(moment().format('YYYY-MM-DD'));

  const safeFlights = registeredFlights || [];

  // ====== Small stats (dùng cho snapshot ở trên) ======
  const { totalFlights, upcomingFlights } = useMemo(() => {
    const now = moment();
    let total = 0;
    let upcoming = 0;

    for (let i = 0; i < safeFlights.length; i++) {
      const f = safeFlights[i];
      total += 1;

      // registeredFlights timestamp là seconds
      const ts = Number(f.timestamp);
      if (!isNaN(ts) && moment(ts * 1000).isAfter(now)) {
        upcoming += 1;
      }
    }

    return { totalFlights: total, upcomingFlights: upcoming };
  }, [safeFlights]);

  // ====== Handlers ======
  const handleFlightNameChange = ({ target }) => setFlightName(target.value);
  const handleAirlineAddressChange = (e, { value }) => {
    setAirlineAddress(value);
  };
  const handleDateChange = ({ target }) => setDate(target.value);

  const onAirlineAddressError = () => {
    setAirlineAddressError(
      'Must provide a valid (registered and funded) airline'
    );
    setTimeout(() => setAirlineAddressError(null), 3000);
  };

  const onDateError = (msg) => {
    const msgSuffix = '. Must provide a valid date in YYYY-MM-DD format';
    setDateError(msg + msgSuffix);
    setTimeout(() => setDateError(null), 3000);
  };

  const clearFormFields = () => {
    setAirlineAddressError(null);
    setDateError(null);
    setFlightName('');
    setAirlineAddress('');
    setLoading(false);
    // reset về hôm nay thay vì chuỗi rỗng
    setDate(moment().format('YYYY-MM-DD'));
  };

  const dateInSeconds = () => {
    // parse đúng format input
    const d = moment(date, 'YYYY-MM-DD', true);

    if (!d.isValid()) {
      onDateError('Invalid date');
      return [false, ''];
    }
    if (!d.isAfter(moment().add(1, 'minutes'))) {
      onDateError('Date must be at least 1 minute later than now.');
      return [false, ''];
    }

    return [true, Math.floor(d.valueOf() / 1000)];
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      let formHasErrors = false;
      setLoading(true);

      if (airlineAddress === '') {
        onAirlineAddressError();
        formHasErrors = true;
      }

      const res = dateInSeconds();
      const dateValid = res[0];
      const timestamp = res[1];

      if (!dateValid) {
        console.log('date', dateValid, timestamp);
        formHasErrors = true;
      }

      if (formHasErrors) {
        setLoading(false);
        return;
      }

      console.log('registerFlight CB', airlineAddress, flightName, timestamp);

      const status = await contract.registerFlight(
        airlineAddress,
        flightName,
        timestamp
      );
      console.log(status);

      clearFormFields();
      setInfoMessage('Flight ' + flightName + ' registered successfully!');
      setLoading(false);
    } catch (error) {
      setErrorMessage(error.message);
      console.error(error);
      clearFormFields();
    }
  };

  const format = (flightInfoRaw) => {
    const flightInfo = flightInfoRaw || [];
    if (flightInfo.length === 0) return [];

    return flightInfo.map(function (f) {
      const ts = Number(f.timestamp);
      const formatted = isNaN(ts)
        ? ''
        : moment(ts * 1000).format('lll');

      return Object.assign({}, f, {
        timestamp: formatted,
      });
    });
  };

  const formattedFlights = format(safeFlights);

  return (
    <Container
      style={{
        marginTop: '2.7rem',
        marginBottom: '3.5rem',
        maxWidth: 1160,
      }}
    >
      {/* Header + nhãn nhỏ */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 16,
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          marginBottom: '1.4rem',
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
            Schedule & Inventory
          </Label>
          <Header
            as="h2"
            content="Flights Management"
            style={{ color: COLOR_TEXT_MAIN, marginBottom: 0 }}
          />
          <Header.Subheader
            style={{
              color: COLOR_TEXT_MAIN,
              opacity: 0.82,
              marginTop: 4,
              maxWidth: 540,
            }}
          >
            Register future flights for funded airlines and maintain a clear,
            auditable schedule used by the insurance engine.
          </Header.Subheader>
        </div>

        <div
          style={{
            fontSize: 11.5,
            color: COLOR_TEXT_MAIN,
            opacity: 0.9,
            maxWidth: 360,
            textAlign: 'right',
          }}
        >
          <div
            style={{
              fontWeight: 600,
              marginBottom: 4,
            }}
          >
            Good practice
          </div>
          <div style={{ lineHeight: 1.5 }}>
            <div>
              <b>•</b> Only register flights from <b>funded airlines</b>.
            </div>
            <div>
              <b>•</b> Use realistic dates; the contract enforces that departure
              must be slightly in the future.
            </div>
            <div>
              <b>•</b> Each flight acts as a key for all related insurance
              policies.
            </div>
          </div>
        </div>
      </div>

      {/* Snapshot full-width phía trên, giống kiểu summary chung */}
      <Segment
        raised
        style={{
          background: '#ffffff',
          borderRadius: 14,
          boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
          marginBottom: '1.7rem',
          padding: '1.2rem 1.4rem',
        }}
      >
        <Header
          as="h4"
          style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.6rem' }}
        >
          Schedule snapshot
        </Header>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 18,
            alignItems: 'center',
            fontSize: 13,
            color: COLOR_TEXT_MAIN,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon
              name="plane"
              style={{ color: COLOR_DARK, margin: 0 }}
            />
            <div>
              <div style={{ opacity: 0.7, fontSize: 11 }}>Total flights</div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: COLOR_TEXT_MAIN,
                }}
              >
                {totalFlights}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon
              name="clock outline"
              style={{ color: COLOR_PRIMARY, margin: 0 }}
            />
            <div>
              <div style={{ opacity: 0.7, fontSize: 11 }}>
                Upcoming flights
              </div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: COLOR_TEXT_MAIN,
                }}
              >
                {upcomingFlights}
              </div>
            </div>
          </div>

          <div
            style={{
              fontSize: 12,
              opacity: 0.85,
              maxWidth: 420,
            }}
          >
            This schedule view is derived from on-chain data. Any new flight you
            register below immediately becomes available to the insurance
            module.
          </div>
        </div>
      </Segment>

      {/* MAIN LAYOUT: trái = form, phải = bảng */}
      <Grid stackable columns={2}>
        {/* Cột trái: Register Flight card */}
        <Grid.Column width={10}>
          <Segment
            raised
            style={{
              background:
                'linear-gradient(135deg, #ffffff 0%, #f4feff 100%)',
              borderRadius: 18,
              borderTop: '5px solid ' + COLOR_PRIMARY,
              boxShadow: '0 16px 40px rgba(0,0,0,0.14)',
              padding: '1.8rem 1.9rem',
              marginBottom: '1.5rem',
            }}
          >
            <Header
              as="h3"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.6rem' }}
            >
              Register Flight
            </Header>
            <p
              style={{
                fontSize: 12,
                color: COLOR_TEXT_MAIN,
                opacity: 0.8,
                marginBottom: '1.1rem',
              }}
            >
              Link a flight to a funded airline and a concrete departure time.
              Once registered, this schedule is used to calculate delays and
              trigger payouts.
            </p>
            <RegisterFlightForm
              loading={loading}
              airlines={airlines}
              flightName={flightName}
              handleFlightNameChange={handleFlightNameChange}
              airlineAddress={airlineAddress}
              handleAirlineAddressChange={handleAirlineAddressChange}
              onAirlineAddressError={airlineAddressError}
              date={date}
              onDateError={dateError}
              handleDateChange={handleDateChange}
              onSubmit={onSubmit}
            />
          </Segment>
        </Grid.Column>

        {/* Cột phải: chỉ bảng Registered Flights */}
        <Grid.Column width={6}>
          <Segment
            style={{
              background: COLOR_BG_LIGHT,
              borderRadius: 12,
              borderTop: '4px solid ' + COLOR_PRIMARY,
              boxShadow: '0 10px 25px rgba(0,0,0,0.04)',
              padding: '1.4rem 1.5rem',
            }}
          >
            <Header
              as="h4"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.75rem' }}
            >
              Registered Flights
            </Header>
            {formattedFlights.length === 0 ? (
              <div
                style={{
                  fontSize: 12,
                  color: COLOR_TEXT_MAIN,
                  opacity: 0.85,
                }}
              >
                No flights registered yet. Once you register a flight on the
                left, it will appear here with its airline and departure time.
              </div>
            ) : (
              <FlightsTable
                header={['Airline', 'Flight Name', 'Date & Time']}
                body={formattedFlights}
              />
            )}
          </Segment>
        </Grid.Column>
      </Grid>
    </Container>
  );
};

export default Flight;

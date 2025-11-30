// src/components/Insurance.js
import React, { useState } from 'react';
import {
  Container,
  Grid,
  Header,
  Segment,
  Icon,
  Label,
  Statistic,
} from 'semantic-ui-react';
import BuyForm from './BuyForm';
import { Table as PolicyTable } from './Table';
import contract from '../services/contract';

// Palette
const COLOR_BG_LIGHT = '#bcfefe';
const COLOR_PRIMARY = '#2d99ae';
const COLOR_TEXT_MAIN = '#305669';

const Insurance = ({
  setErrorMessage,
  setInfoMessage,
  registeredFlights,
  customers,
  policies,
  admin,
}) => {
  const [loading, setLoading] = useState(false);
  const [airlineAddress, setAirlineAddress] = useState('');
  const [airlineAddressError, setAirlineAddressError] = useState(null);

  const [flightName, setFlightName] = useState('');
  const [flightNameError, setFlightNameError] = useState(null);

  const [flights, setFlights] = useState([]);
  const [flightTime, setFlightTime] = useState('');

  const [fundAmount, setFundAmount] = useState('');
  const [fundAmountError, setFundAmountError] = useState(null);
  const [fundUnit, setFundUnit] = useState('ether');

  const [buyer, setBuyer] = useState('');
  const [buyerError, setBuyerError] = useState(null);

  // Plan type (UI only)
  const [planType, setPlanType] = useState('standard'); // basic | standard | premium

  // ===== Helpers =====
  const timestampToDate = (timestamp) =>
    new Date(Number(timestamp) * 1000).toLocaleString();

  const airlinesForRegisteredFlights = () => {
    if (!registeredFlights) return [];
    const airlines = registeredFlights.map(function (fl) {
      return fl.airline;
    });
    return Array.from(new Set(airlines));
  };

  const flightsFor = (airline) => {
    if (!registeredFlights) return [];
    return registeredFlights.filter(function (f) {
      return f.airline === airline;
    });
  };

  const flightFor = (airline, flight) => {
    const fls = flightsFor(airline);
    return fls.find(function (fl) {
      return fl.name === flight;
    });
  };

  const getTimeFor = (flight) => {
    const fl = flights.find(function (f) {
      return f.name === flight;
    });
    return timestampToDate(fl ? fl.timestamp : '');
  };

  const formatAddress = (str) => {
    if (!str) return '';
    if (str.indexOf('0x') === 0 && str.length > 40) {
      return str.substring(0, 9) + '...' + str.substring(str.length - 8);
    }
    return str;
  };

  // ===== Form handlers =====
  const handleAirlineAddressChange = (e, data) => {
    const value = data.value;
    setAirlineAddress(value);
    setFlights(flightsFor(value));
  };

  const handleBuyerChange = (e, data) => {
    setBuyer(data.value);
  };

  const handleFlightNameChange = (e, data) => {
    const value = data.value;
    setFlightName(value);
    setFlightTime(getTimeFor(value));
  };

  const handleFundUnitChange = (e, data) => {
    setFundUnit(data.value);
  };

  const handleFundAmountChange = (event) =>
    setFundAmount(event.target.value);

  const handlePlanTypeChange = (e, data) => {
    const value = data.value;
    setPlanType(value);
    // Gợi ý coverage theo plan – chỉ là UX, on-chain vẫn giới hạn 1 ETH
    if (value === 'basic') setFundAmount('0.5');
    else if (value === 'standard') setFundAmount('1');
    else if (value === 'premium') setFundAmount('1.5');
  };

  // ===== Error helpers =====
  const onAirlineAddressError = () => {
    setAirlineAddressError(
      'Must provide a valid (registered and funded) airline'
    );
    setTimeout(function () {
      setAirlineAddressError(null);
    }, 3000);
  };

  const onFlightNameError = () => {
    setFlightNameError('Must provide a valid (registered) flight name');
    setTimeout(function () {
      setFlightNameError(null);
    }, 3000);
  };

  const onBuyerError = () => {
    setBuyerError('Must provide a wallet address of a valid buyer');
    setTimeout(function () {
      setBuyerError(null);
    }, 3000);
  };

  const onFundAmountError = () => {
    setFundAmountError('Fund amount must be atleast 1 Ether');
    setTimeout(function () {
      setFundAmountError(null);
    }, 3000);
  };

  const clearFormFields = () => {
    setAirlineAddressError(null);
    setFlightNameError(null);
    setBuyerError(null);
    setFundAmountError(null);

    setAirlineAddress('');
    setFlightName('');
    setFundAmount('');
    setFlightTime('');
    setBuyer('');
    setPlanType('standard');
    setLoading(false);
  };

  // ===== On submit =====
  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);

      if (!airlineAddress) {
        onAirlineAddressError();
        setLoading(false);
        return;
      }

      if (!flightName) {
        onFlightNameError();
        setLoading(false);
        return;
      }

      if (!buyer) {
        onBuyerError();
        setLoading(false);
        return;
      }

      const flight = flightFor(airlineAddress, flightName);
      if (!flight) {
        onFlightNameError();
        setLoading(false);
        return;
      }

      console.log(
        'in Insurance buy submit...',
        flight,
        buyer,
        fundAmount,
        fundUnit,
        planType
      );

      const status = await contract.buy(
        flight.airline,
        flight.name,
        flight.timestamp,
        fundAmount,
        fundUnit,
        buyer
      );
      console.log('buy status:', status);

      clearFormFields();
      setInfoMessage(
        'Insurance Policy (' +
          planType.toUpperCase() +
          ') for flight ' +
          flightName +
          ' registered successfully!'
      );
    } catch (error) {
      setErrorMessage(error.message);
      console.error(error);
      clearFormFields();
    }
  };

  // ===== Status badge (dot màu giống legend) =====
  const renderStatusBadge = (status) => {
    const raw = status || '';
    const s = raw.toUpperCase();

    let color = 'grey';

    // mapping theo meaning, chỉnh lại nếu enum on-chain khác
    if (
      s.indexOf('CREDIT') !== -1 ||
      s.indexOf('PAID') !== -1 ||
      s.indexOf('PAYOUT') !== -1
    ) {
      // Credit available
      color = 'blue';
    } else if (
      s.indexOf('DELAY') !== -1 ||
      s.indexOf('LATE') !== -1 ||
      s.indexOf('PENDING') !== -1
    ) {
      // Delayed – pending
      color = 'orange';
    } else if (
      s.indexOf('ON_TIME') !== -1 ||
      s.indexOf('ONTIME') !== -1 ||
      s.indexOf('CLOSED') !== -1 ||
      s.indexOf('OK') !== -1
    ) {
      // On-time / no payout
      color = 'green';
    }

    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <Icon name="circle" color={color} size="small" />
        <span style={{ fontSize: 12, color: COLOR_TEXT_MAIN }}>
          {raw}
        </span>
      </span>
    );
  };

  // ===== Table handling =====
  const handleRowClick = async (airline, flight, timestamp) => {
    try {
      console.log(
        'fetchFlightStatus request',
        airline,
        flight,
        timestamp,
        admin
      );
      const status = await contract.fetchFlightStatus(
        airline,
        flight,
        timestamp,
        admin
      );
      console.log('fetchFlightStatus status:', status);
      setInfoMessage('Flight status request sent...');
    } catch (error) {
      setErrorMessage(error.message);
      console.error(error);
    }
  };

  const tableBodyRenderer = function (row, i) {
    const customer = row.customer;
    const airline = row.airline;
    const flight = row.flight;
    const timestamp = row.timestamp;
    const status = row.status;

    return {
      key: 'row-' + i,
      onClick: function () {
        handleRowClick(airline, flight, timestamp);
      },
      cells: [
        formatAddress(customer),
        formatAddress(airline),
        flight,
        {
          key: 'timestamp',
          singleLine: true,
          content: timestampToDate(timestamp),
        },
        {
          key: 'status',
          singleLine: true,
          content: renderStatusBadge(status),
        },
      ],
    };
  };

  // ===== Snapshot metrics (giống style Airline) =====
  const totalPolicies = policies ? policies.length : 0;
  const distinctCustomers = policies
    ? Array.from(
        new Set(
          policies
            .map(function (p) {
              return p.customer;
            })
            .filter(function (c) {
              return !!c;
            })
        )
      ).length
    : 0;
  const distinctFlights = policies
    ? Array.from(
        new Set(
          policies
            .map(function (p) {
              return (p.airline || '') + '|' + (p.flight || '');
            })
            .filter(function (f) {
              return f !== '|';
            })
        )
      ).length
    : 0;
  const openPolicies = policies
    ? policies.filter(function (p) {
        return p.status !== 'CLOSED';
      }).length
    : 0;

  // ===== Form wrapper =====
  const renderForm = () => {
    if (!registeredFlights || registeredFlights.length < 1) {
      return (
        <Container text>
          <p style={{ color: COLOR_TEXT_MAIN, opacity: 0.8 }}>
            No registered flights available yet. Please register and fund at
            least one airline and flight in the <b>Airlines</b> and{' '}
            <b>Flights</b> sections first.
          </p>
        </Container>
      );
    }

    return (
      <BuyForm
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
        fundAmount={fundAmount}
        handleFundAmountChange={handleFundAmountChange}
        onFundAmountError={fundAmountError}
        fundUnit={fundUnit}
        handleFundUnitChange={handleFundUnitChange}
        customers={customers}
        buyer={buyer}
        onBuyerError={buyerError}
        handleBuyerChange={handleBuyerChange}
        planType={planType}
        handlePlanTypeChange={handlePlanTypeChange}
      />
    );
  };

  // ===== MAIN RENDER =====
  return (
    <Container
      style={{
        marginTop: '2.7rem',
        marginBottom: '3.5rem',
        maxWidth: 1160,
      }}
    >
      {/* Header + intro, đồng bộ với Airline.js */}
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
            Coverage & Claims
          </Label>
          <Header
            as="h2"
            content="Flight Insurance"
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
            Issue on-chain flight delay policies, track insured customers and
            trigger claim resolution based on decentralized flight status
            updates.
          </Header.Subheader>
        </div>

        {/* Workflow text giống Airline style */}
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
            Policy workflow
          </div>
          <div style={{ textAlign: 'right', lineHeight: 1.5 }}>
            <div>
              <b>1.</b> Fund airlines and register flights in their modules.
            </div>
            <div>
              <b>2.</b> Issue insurance policies here for specific flights.
            </div>
            <div>
              <b>3.</b> Oracles update status; customers withdraw payouts from
              <b> Accounts</b>.
            </div>
          </div>
        </div>
      </div>

      {/* MAIN LAYOUT: left = form, right = snapshot + legend + hướng dẫn */}
      <Grid stackable columns={2}>
        {/* LEFT: Buy Insurance */}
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
              marginBottom: '1.75rem',
            }}
          >
            <Header
              as="h3"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.6rem' }}
            >
              Buy Insurance Policy
            </Header>
            <p
              style={{
                fontSize: 12,
                color: COLOR_TEXT_MAIN,
                opacity: 0.8,
                marginBottom: '1.1rem',
              }}
            >
              Select a funded airline and one of its registered flights, choose
              the buyer wallet and configure the coverage amount and plan. All
              premiums are locked in the data contract until a claim is
              resolved.
            </p>
            {renderForm()}
          </Segment>
        </Grid.Column>

        {/* RIGHT: Snapshot + legend + hướng dẫn */}
        <Grid.Column width={6}>
          {/* Snapshot */}
          <Segment
            raised
            style={{
              background: '#ffffff',
              borderRadius: 16,
              boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
              marginBottom: '1.2rem',
              padding: '1.4rem 1.5rem',
            }}
          >
            <Header
              as="h4"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.6rem' }}
            >
              Insurance snapshot
            </Header>
            <Grid columns={2} stackable>
              <Grid.Column>
                <Statistic size="mini">
                  <Statistic.Label
                    style={{
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: 1,
                      color: COLOR_TEXT_MAIN,
                      opacity: 0.7,
                    }}
                  >
                    Total policies
                  </Statistic.Label>
                  <Statistic.Value
                    style={{ fontSize: 18, color: COLOR_TEXT_MAIN }}
                  >
                    {totalPolicies}
                  </Statistic.Value>
                </Statistic>
              </Grid.Column>
              <Grid.Column>
                <Statistic size="mini">
                  <Statistic.Label
                    style={{
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: 1,
                      color: COLOR_TEXT_MAIN,
                      opacity: 0.7,
                    }}
                  >
                    Insured customers
                  </Statistic.Label>
                  <Statistic.Value
                    style={{ fontSize: 18, color: COLOR_TEXT_MAIN }}
                  >
                    {distinctCustomers}
                  </Statistic.Value>
                </Statistic>
              </Grid.Column>
              <Grid.Column>
                <Statistic size="mini">
                  <Statistic.Label
                    style={{
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: 1,
                      color: COLOR_TEXT_MAIN,
                      opacity: 0.7,
                    }}
                  >
                    Covered flights
                  </Statistic.Label>
                  <Statistic.Value
                    style={{ fontSize: 18, color: '#0c5776' }}
                  >
                    {distinctFlights}
                  </Statistic.Value>
                </Statistic>
              </Grid.Column>
              <Grid.Column>
                <Statistic size="mini">
                  <Statistic.Label
                    style={{
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: 1,
                      color: COLOR_TEXT_MAIN,
                      opacity: 0.7,
                    }}
                  >
                    Open policies
                  </Statistic.Label>
                  <Statistic.Value
                    style={{ fontSize: 18, color: '#C1785A' }}
                  >
                    {openPolicies}
                  </Statistic.Value>
                </Statistic>
              </Grid.Column>
            </Grid>
          </Segment>

          {/* Legend + How it works */}
          <Segment
            style={{
              background: '#ffffff',
              borderRadius: 14,
              boxShadow: '0 8px 22px rgba(0,0,0,0.04)',
              marginBottom: '1rem',
              padding: '1.1rem 1.25rem',
            }}
          >
            <Header
              as="h4"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.4rem' }}
            >
              Policy & status legend
            </Header>
            <div
              style={{
                fontSize: 11.5,
                color: COLOR_TEXT_MAIN,
                opacity: 0.85,
                lineHeight: 1.55,
              }}
            >
              <p style={{ marginBottom: 4 }}>
                <Icon name="circle" color="green" />{' '}
                <b>On-time / No payout</b> – policy exists, flight landed on
                time or not eligible.
              </p>
              <p style={{ marginBottom: 4 }}>
                <Icon name="circle" color="orange" />{' '}
                <b>Delayed – pending</b> – status updated but credit not yet
                finalised.
              </p>
              <p style={{ marginBottom: 0 }}>
                <Icon name="circle" color="blue" />{' '}
                <b>Credit available</b> – payout has been allocated as on-chain
                credit and can be withdrawn from the <b>Accounts</b> page.
              </p>
            </div>
          </Segment>

          <Segment
            style={{
              background: COLOR_BG_LIGHT,
              borderRadius: 16,
              borderTop: '4px solid ' + COLOR_PRIMARY,
              boxShadow: '0 10px 25px rgba(0,0,0,0.04)',
              padding: '1.4rem 1.5rem',
            }}
          >
            <Header
              as="h4"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.5rem' }}
            >
              How it works
            </Header>
            <p style={{ fontSize: 13, color: COLOR_TEXT_MAIN }}>
              <Icon name="check circle" /> <b>Register & fund airlines</b>{' '}
              first in the Airlines module. Only funded airlines can be used
              here.
              <br />
              <Icon name="check circle" /> <b>Register flights</b> with a
              future departure time in the Flights module.
              <br />
              <Icon name="check circle" /> <b>Issue policies</b> from this
              screen: funds are paid in ETH and held in the data contract.
              <br />
              <Icon name="check circle" /> <b>Resolve claims</b> via oracle
              updates or admin actions. When flights are late due to airline
              fault, customer credit is updated and can be withdrawn.
            </p>
          </Segment>
        </Grid.Column>
      </Grid>

      {/* ===== Policies table ===== */}
      <div style={{ marginTop: '2.2rem' }}>
        <Header
          as="h3"
          style={{ color: COLOR_TEXT_MAIN, marginBottom: 4 }}
        >
          Purchased Policies
        </Header>
        <small>
          <i>Click on any row to trigger a flight status request.</i>
        </small>

        <Segment
          raised
          style={{
            marginTop: '0.75rem',
            borderRadius: 12,
            background: '#ffffff',
            boxShadow: '0 10px 25px rgba(0,0,0,0.06)',
          }}
        >
          <PolicyTable
            selectable
            celled
            striped={false}
            header={['Customer', 'Airline', 'Flight', 'Time', 'Status']}
            body={policies}
            bodyRenderer={tableBodyRenderer}
          />
        </Segment>
      </div>
    </Container>
  );
};

export default Insurance;

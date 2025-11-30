// src/components/Airline.js
import React, { useState, useMemo } from 'react';
import {
  Header,
  Segment,
  Grid,
  Container,
  List,
  Icon,
  Statistic,
  Label,
} from 'semantic-ui-react';
import RegisterAirlineForm from './RegisterAirlineForm';
import FundAirlineForm from './FundAirlineForm';
import contract from '../services/contract';

// Palette
const COLOR_BG_LIGHT = '#bcfefe';
const COLOR_PRIMARY = '#2d99ae';
const COLOR_TEXT_MAIN = '#305669';
const COLOR_DARK = '#0c5776';

const Airline = ({
  possibleAirlines,
  registeredAirlines,
  fundedAirlines,
  airlineRegFee,
  setInfoMessage,
  setErrorMessage,
}) => {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [airlineAddress, setAirlineAddress] = useState('');
  const [requester, setRequester] = useState('');
  const [funds, setFunds] = useState('10');
  const [loading, setLoading] = useState(false);

  const shorten = (addr) => {
    if (!addr || typeof addr !== 'string' || addr.indexOf('0x') !== 0) {
      return addr;
    }
    return addr.slice(0, 8) + '…' + addr.slice(-6);
  };

  // ===== Metrics (network snapshot) =====
  const {
    totalCandidates,
    totalRegistered,
    totalFunded,
    totalPendingFunding,
  } = useMemo(() => {
    const regArr = registeredAirlines || [];
    const fundArr = fundedAirlines || [];
    const candArr = possibleAirlines || [];

    const registeredSet = new Set(regArr);
    const fundedSet = new Set(fundArr);
    const pending = regArr.filter((a) => !fundedSet.has(a)).length;

    return {
      totalCandidates: candArr.length,
      totalRegistered: registeredSet.size,
      totalFunded: fundedSet.size,
      totalPendingFunding: pending,
    };
  }, [possibleAirlines, registeredAirlines, fundedAirlines]);

  // ===== Handlers =====
  const handleNameChange = (e) => setName(e.target.value);
  const handleAddressChange = (e, { value }) => setAddress(value);
  const handleAirlineAddressChange = (e, { value }) =>
    setAirlineAddress(value);
  const handleFundsChange = (e) => setFunds(e.target.value);
  const handleRequesterChange = (e, { value }) => setRequester(value);

  const handleFundAirlineSubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      console.log('handleFundAirlineSubmit', airlineAddress, funds);
      const status = await contract.fundAirline(airlineAddress, funds);
      console.log('FundAirline call status:', status);
      setLoading(false);
      setAirlineAddress('');
      setFunds('');
      setInfoMessage(
        'Airline funded successfully and is now active in the network.'
      );
    } catch (error) {
      console.log('error', error);
      setLoading(false);
      setErrorMessage(error.message);
    }
  };

  const handleAirlineRegistration = async (event) => {
    event.preventDefault();
    setLoading(true);
    console.log('name', name, address);
    try {
      const status = await contract.registerAirline(name, address, requester);
      console.log('registerAirline call status', status);
      setName('');
      setAddress('');
      setRequester('');
      setLoading(false);
      setInfoMessage('Airline registration proposal submitted successfully.');
    } catch (error) {
      console.log('error', error);
      setLoading(false);
      setErrorMessage(error.message);
    }
  };

  const availableAccounts = () => {
    const candArr = possibleAirlines || [];
    const regArr = registeredAirlines || [];
    const fundArr = fundedAirlines || [];

    let accts = candArr.filter((acc) => regArr.indexOf(acc) === -1);
    accts = accts.filter((acc) => fundArr.indexOf(acc) === -1);
    return accts;
  };

  const renderFundedAirlines = () => {
    const fundArr = fundedAirlines || [];
    if (fundArr.length === 0) {
      return (
        <div style={{ fontSize: 12, color: COLOR_TEXT_MAIN, opacity: 0.8 }}>
          No funded airlines yet. Once an airline stakes the minimum amount,
          it will appear here as <b>Active</b>.
        </div>
      );
    }
    return (
      <List divided relaxed size="small">
        {fundArr.map((a) => (
          <List.Item
            key={'funded_' + Math.random().toString(36).substring(2, 9)}
          >
            <Icon name="check circle" style={{ color: '#21ba45' }} />
            <List.Content>
              <List.Header
                style={{
                  fontFamily: 'monospace',
                  fontSize: 12,
                  color: COLOR_TEXT_MAIN,
                }}
              >
                {shorten(a)}
              </List.Header>
              <List.Description
                style={{ fontSize: 11, color: COLOR_TEXT_MAIN, opacity: 0.78 }}
              >
                <Label
                  size="mini"
                  color="green"
                  basic
                  style={{
                    borderRadius: 999,
                    textTransform: 'uppercase',
                    fontSize: 10,
                    letterSpacing: 1,
                    marginRight: 6,
                  }}
                >
                  Active
                </Label>
                Eligible to register flights, sell insurance and join consensus.
              </List.Description>
            </List.Content>
          </List.Item>
        ))}
      </List>
    );
  };

  const renderRegisteredNotFunded = () => {
    const regArr = registeredAirlines || [];
    const fundArr = fundedAirlines || [];

    const notFunded = regArr.filter((a) => fundArr.indexOf(a) === -1);

    if (notFunded.length === 0) {
      return (
        <div style={{ fontSize: 12, color: COLOR_TEXT_MAIN, opacity: 0.8 }}>
          No pending airlines — all registered airlines are already funded.
        </div>
      );
    }

    return (
      <List divided relaxed size="small">
        {notFunded.map((a) => (
          <List.Item
            key={'pending_' + Math.random().toString(36).substring(2, 9)}
          >
            <Icon name="warning circle" style={{ color: '#C1785A' }} />
            <List.Content>
              <List.Header
                style={{
                  fontFamily: 'monospace',
                  fontSize: 12,
                  color: COLOR_TEXT_MAIN,
                }}
              >
                {shorten(a)}
              </List.Header>
              <List.Description
                style={{ fontSize: 11, color: COLOR_TEXT_MAIN, opacity: 0.85 }}
              >
                <Label
                  size="mini"
                  basic
                  style={{
                    borderRadius: 999,
                    borderColor: '#C1785A',
                    color: '#C1785A',
                    textTransform: 'uppercase',
                    fontSize: 10,
                    letterSpacing: 1,
                    marginRight: 6,
                  }}
                >
                  Awaiting funding
                </Label>
                Registered but still needs to stake funds to become active.
              </List.Description>
            </List.Content>
          </List.Item>
        ))}
      </List>
    );
  };

  return (
    <Container
      style={{
        marginTop: '2.7rem',
        marginBottom: '3.5rem',
        maxWidth: 1160,
      }}
    >
      {/* Header + short intro */}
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
            Governance & Onboarding
          </Label>
          <Header
            as="h2"
            content="Airlines Management"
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
            Manage the full lifecycle of airline participants — from initial
            registration proposal to funding and activation on-chain.
          </Header.Subheader>
        </div>

        {/* Simple workflow text */}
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
            Operational workflow
          </div>
          <div style={{ textAlign: 'right', lineHeight: 1.5 }}>
            <div>
              <b>1.</b> Pick a candidate account and register it as an airline.
            </div>
            <div>
              <b>2.</b> Stake the minimum amount to mark the airline as{' '}
              <b>Active</b>.
            </div>
            <div>
              <b>3.</b> Active airlines can register flights, sell insurance
              and join consensus.
            </div>
          </div>
        </div>
      </div>

      {/* MAIN LAYOUT: left = actions, right = status & metrics */}
      <Grid stackable columns={2}>
        {/* LEFT: Actions (forms) */}
        <Grid.Column width={10}>
          {/* Register Airline */}
          <Segment
            raised
            style={{
              background:
                'linear-gradient(135deg, #ffffff 0%, #f4feff 100%)',
              borderRadius: 18,
              borderTop: `5px solid ${COLOR_PRIMARY}`,
              boxShadow: '0 16px 40px rgba(0,0,0,0.14)',
              padding: '1.8rem 1.9rem',
              marginBottom: '1.75rem',
            }}
          >
            <Header
              as="h3"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.6rem' }}
            >
              Register Airline
            </Header>
            <p
              style={{
                fontSize: 12,
                color: COLOR_TEXT_MAIN,
                opacity: 0.8,
                marginBottom: '1.1rem',
              }}
            >
              Introduce a new airline identity into the network. Choose:
              <br />
              <b>• Airline address</b> – the on-chain owner, and
              <br />
              <b>• Requester</b> – the account proposing this registration.
            </p>
            <RegisterAirlineForm
              availableAccounts={availableAccounts()}
              fundedAirlines={fundedAirlines || []}
              name={name}
              address={address}
              requester={requester}
              handleNameChange={handleNameChange}
              handleAddressChange={handleAddressChange}
              handleRequesterChange={handleRequesterChange}
              loading={loading}
              onSubmit={handleAirlineRegistration}
            />
          </Segment>

          {/* Fund Airline */}
          <Segment
            raised
            style={{
              background:
                'linear-gradient(135deg, #ffffff 0%, #f9ffff 100%)',
              borderRadius: 18,
              borderTop: `5px solid ${COLOR_PRIMARY}`,
              boxShadow: '0 16px 40px rgba(0,0,0,0.14)',
              padding: '1.8rem 1.9rem',
            }}
          >
            <Header
              as="h3"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.6rem' }}
            >
              Fund Airline
            </Header>
            <p
              style={{
                fontSize: 12,
                color: COLOR_TEXT_MAIN,
                opacity: 0.8,
                marginBottom: '1.1rem',
              }}
            >
              After registration, the airline must stake the required amount of
              Ether to become <b>Active</b>. Only active airlines can register
              flights and sell insurance policies.
            </p>
            <FundAirlineForm
              registeredAirlines={registeredAirlines || []}
              address={airlineAddress}
              amount={funds}
              minRegFee={airlineRegFee || 10}
              handleAddressChange={handleAirlineAddressChange}
              handleAmountChange={handleFundsChange}
              loading={loading}
              onSubmit={handleFundAirlineSubmit}
            />
          </Segment>
        </Grid.Column>

        {/* RIGHT: Network snapshot + status lists */}
        <Grid.Column width={6}>
          {/* Network snapshot (metrics) */}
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
              Network snapshot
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
                    Candidate accounts
                  </Statistic.Label>
                  <Statistic.Value
                    style={{ fontSize: 18, color: COLOR_TEXT_MAIN }}
                  >
                    {totalCandidates}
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
                    Registered airlines
                  </Statistic.Label>
                  <Statistic.Value
                    style={{ fontSize: 18, color: COLOR_DARK }}
                  >
                    {totalRegistered}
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
                    Active (funded)
                  </Statistic.Label>
                  <Statistic.Value style={{ fontSize: 18, color: '#21ba45' }}>
                    {totalFunded}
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
                    Pending funding
                  </Statistic.Label>
                  <Statistic.Value style={{ fontSize: 18, color: '#C1785A' }}>
                    {totalPendingFunding}
                  </Statistic.Value>
                </Statistic>
              </Grid.Column>
            </Grid>
          </Segment>

          {/* Legend */}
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
              Status legend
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
                <Label
                  size="mini"
                  color="green"
                  basic
                  style={{
                    borderRadius: 999,
                    textTransform: 'uppercase',
                    fontSize: 10,
                    letterSpacing: 1,
                    marginRight: 6,
                  }}
                >
                  Active
                </Label>
                Airline is funded and fully participating in the protocol.
              </p>
              <p style={{ marginBottom: 0 }}>
                <Label
                  size="mini"
                  basic
                  style={{
                    borderRadius: 999,
                    borderColor: '#C1785A',
                    color: '#C1785A',
                    textTransform: 'uppercase',
                    fontSize: 10,
                    letterSpacing: 1,
                    marginRight: 6,
                  }}
                >
                  Awaiting funding
                </Label>
                Airline has been registered but still needs to stake funds.
              </p>
            </div>
          </Segment>

          {/* Funded & Pending lists */}
          <Segment
            style={{
              background: COLOR_BG_LIGHT,
              borderRadius: 16,
              marginBottom: '1rem',
              borderTop: `4px solid ${COLOR_PRIMARY}`,
              boxShadow: '0 10px 25px rgba(0,0,0,0.04)',
              padding: '1.4rem 1.5rem',
            }}
          >
            <Header
              as="h4"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.5rem' }}
            >
              Funded Airlines (Active)
            </Header>
            {renderFundedAirlines()}
          </Segment>

          <Segment
            style={{
              background: COLOR_BG_LIGHT,
              borderRadius: 16,
              borderTop: `4px solid ${COLOR_PRIMARY}`,
              boxShadow: '0 10px 25px rgba(0,0,0,0.04)',
              padding: '1.4rem 1.5rem',
            }}
          >
            <Header
              as="h4"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.5rem' }}
            >
              Registered (Not Funded Yet)
            </Header>
            {renderRegisteredNotFunded()}
          </Segment>
        </Grid.Column>
      </Grid>
    </Container>
  );
};

export default Airline;

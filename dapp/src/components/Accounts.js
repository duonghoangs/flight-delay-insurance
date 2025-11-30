// src/components/Accounts.js
import React from 'react';
import {
  Container,
  Header,
  Button,
  List,
  Segment,
  Icon,
  Label,
  Grid,
  Statistic,
} from 'semantic-ui-react';
import Web3 from '../utils/Web3';
import contract from '../services/contract';

// Palette
const COLOR_BG_LIGHT = '#bcfefe';
const COLOR_PRIMARY = '#2d99ae';
const COLOR_DARK = '#0c5776';
const COLOR_TEXT_MAIN = '#305669';

const Status = ({ status }) => {
  return (
    <Segment
      compact
      style={{
        background: COLOR_BG_LIGHT,
        borderRadius: 12,
        color: COLOR_TEXT_MAIN,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '0.55rem 0.9rem',
      }}
    >
      <Icon
        name={status ? 'check circle' : 'pause circle'}
        style={{ color: status ? COLOR_PRIMARY : '#f2711c', margin: 0 }}
      />
      <span style={{ fontSize: 13 }}>
        <span style={{ opacity: 0.8 }}>Data Contract:</span>{' '}
        <strong>{status ? 'Operational' : 'Paused'}</strong>
      </span>
    </Segment>
  );
};

// ==== Item cho từng account (customer / airline) ====
const AccountItem = ({ account, icon, balance, credit, fst, handleWithdraw }) => {
  const isCustomer = icon === 'user'; // user = Customers, plane = Airlines
  const hasCredit =
    credit !== 'click to refresh' && credit !== '0' && credit !== undefined;

  const fstDisplay = fst != null && fst !== undefined ? fst : '0';

  const creditItemDescription = () => {
    return (
      <>
        <Label
          as="span"
          basic
          style={{
            borderColor: COLOR_PRIMARY,
            color: COLOR_TEXT_MAIN,
            marginRight: 8,
          }}
        >
          Avail. Credit:
          <Label.Detail>{credit}</Label.Detail>
        </Label>
        {hasCredit && (
          <Label
            as="a"
            account={account}
            onClick={handleWithdraw}
            basic
            style={{
              borderColor: COLOR_PRIMARY,
              color: COLOR_PRIMARY,
            }}
          >
            <Icon name="download" />
            Withdraw
          </Label>
        )}
      </>
    );
  };

  return (
    <List.Item
      style={{
        padding: '0.75rem 0',
        borderBottom: '1px solid rgba(0,0,0,0.04)',
      }}
    >
      <List.Icon
        name={icon}
        size="large"
        style={{
          color: isCustomer ? COLOR_PRIMARY : COLOR_DARK,
          marginTop: 3,
        }}
      />
      <List.Content>
        <List.Header
          style={{
            fontFamily: 'monospace',
            fontSize: 13,
            color: isCustomer ? COLOR_TEXT_MAIN : COLOR_DARK,
            wordBreak: 'break-all',
          }}
        >
          {account}
        </List.Header>
        <List.Description
          style={{
            marginTop: 6,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          {/* ETH Balance */}
          <Label
            as="span"
            basic
            style={{
              borderColor: isCustomer ? COLOR_PRIMARY : COLOR_DARK,
              color: isCustomer ? COLOR_TEXT_MAIN : COLOR_DARK,
              marginRight: 4,
            }}
          >
            Balance (ETH):
            <Label.Detail>{balance}</Label.Detail>
          </Label>

          {/* FST Token */}
          <Label
            as="span"
            basic
            style={{
              borderColor: '#C1785A',
              color: '#C1785A',
              marginRight: 4,
            }}
          >
            FST:
            <Label.Detail>{fstDisplay}</Label.Detail>
          </Label>

          {/* Chỉ customer mới có Credit + Withdraw */}
          {isCustomer && creditItemDescription()}
        </List.Description>
      </List.Content>
    </List.Item>
  );
};

const AccountList = ({ allAccounts, icon, accounts, handleWithdraw }) => {
  if (!accounts || accounts.length === 0) {
    return (
      <div
        style={{
          fontSize: 12,
          color: COLOR_TEXT_MAIN,
          opacity: 0.8,
          paddingTop: 4,
        }}
      >
        No accounts available in this group.
      </div>
    );
  }

  const accountAsItems = () =>
    accounts.map(function (a) {
      const account = allAccounts.find(function (acc) {
        return acc.address === a;
      });
      if (!account) return null;
      return (
        <AccountItem
          key={'_' + Math.random().toString(36).substring(2, 9)}
          account={a}
          balance={account.balance}
          credit={account.credit}
          fst={account.fst}
          handleWithdraw={handleWithdraw}
          icon={icon}
        />
      );
    });

  return (
    <List divided relaxed style={{ marginTop: 4, marginBottom: 0 }}>
      {accountAsItems()}
    </List>
  );
};

const Accounts = ({
  ready,
  accounts,
  setAccounts,
  forAirlines,
  forCustomers,
  status,
}) => {
  const handleWithdraw = async (event, data) => {
    event.preventDefault();
    const addr = data.account;
    console.log('handleWithdraw clicked for', addr);
    const txStatus = await contract.pay(addr);
    console.log('handleWithdraw status', txStatus);
    refreshAccounts();
  };

  const refreshAccounts = async () => {
    const web3 = await Web3();
    const updated = accounts.slice(); // clone

    for (let i = 0; i < updated.length; i++) {
      const addr = updated[i].address;
      updated[i].balance = await web3.eth.getBalance(addr);
      updated[i].credit = await contract.getCreditBalance(addr);

      try {
        updated[i].fst = await contract.getTokenBalance(addr);
      } catch (e) {
        console.error('getTokenBalance error for', addr, e);
        updated[i].fst = '0';
      }
    }
    setAccounts(updated);
  };

  const loadCustomerAccounts = () => {
    if (!ready) return <div>Loading...</div>;
    return (
      <AccountList
        icon="user"
        allAccounts={accounts}
        accounts={forCustomers}
        handleWithdraw={handleWithdraw}
      />
    );
  };

  const loadAirlineAccounts = () => {
    if (!ready) return <div>Loading...</div>;
    return (
      <AccountList
        icon="plane"
        allAccounts={accounts}
        accounts={forAirlines}
      />
    );
  };

  // ===== Mini dashboard stats =====
  const totalCustomers = forCustomers ? forCustomers.length : 0;
  const totalAirlines = forAirlines ? forAirlines.length : 0;
  const customersWithCredit = accounts
    ? accounts.filter(function (a) {
        return (
          forCustomers.indexOf(a.address) !== -1 &&
          a.credit &&
          a.credit !== '0'
        );
      }).length
    : 0;

  return (
    <Container
      style={{
        marginTop: '2.7rem',
        marginBottom: '3.5rem',
        maxWidth: 1160,
      }}
    >
      {/* === Header + intro giống Airline === */}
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
            Liquidity & Balances
          </Label>
          <Header
            as="h2"
            content="Accounts Management"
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
            Track airline and customer wallets, on-chain credit balances, and
            FST token rewards that drive the flight delay insurance payouts.
          </Header.Subheader>
        </div>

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
            Funds lifecycle
          </div>
          <div style={{ textAlign: 'right', lineHeight: 1.5 }}>
            <div>
              <b>1.</b> Customers pay premiums when buying insurance.
            </div>
            <div>
              <b>2.</b> When a valid delay occurs, credit is allocated on-chain.
            </div>
            <div>
              <b>3.</b> Customers withdraw their credit as ETH from this
              module.
            </div>
          </div>
        </div>
      </div>

      {/* === HÀNG TRÊN: 3 “bảng còn lại” (snapshot, FST, status) === */}
      <Grid stackable columns={3} style={{ marginBottom: '1.9rem' }}>
        {/* Snapshot metrics */}
        <Grid.Column>
          <Segment
            raised
            style={{
              background: '#ffffff',
              borderRadius: 14,
              boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
              padding: '1.3rem 1.4rem',
            }}
          >
            <Header
              as="h4"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.6rem' }}
            >
              Accounts snapshot
            </Header>
            <Statistic size="tiny">
              <Statistic.Label
                style={{
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                  color: COLOR_TEXT_MAIN,
                  opacity: 0.7,
                }}
              >
                Customers
              </Statistic.Label>
              <Statistic.Value
                style={{ fontSize: 20, color: COLOR_TEXT_MAIN }}
              >
                {totalCustomers}
              </Statistic.Value>
            </Statistic>
            <Statistic size="tiny">
              <Statistic.Label
                style={{
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                  color: COLOR_TEXT_MAIN,
                  opacity: 0.7,
                  marginTop: 6,
                }}
              >
                Airlines
              </Statistic.Label>
              <Statistic.Value style={{ fontSize: 20, color: COLOR_DARK }}>
                {totalAirlines}
              </Statistic.Value>
            </Statistic>
            <Statistic size="tiny">
              <Statistic.Label
                style={{
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                  color: COLOR_TEXT_MAIN,
                  opacity: 0.7,
                  marginTop: 6,
                }}
              >
                With credit
              </Statistic.Label>
              <Statistic.Value style={{ fontSize: 20, color: '#C1785A' }}>
                {customersWithCredit}
              </Statistic.Value>
            </Statistic>
          </Segment>
        </Grid.Column>

        {/* FST legend */}
        <Grid.Column>
          <Segment
            style={{
              background: '#ffffff',
              borderRadius: 14,
              boxShadow: '0 8px 22px rgba(0,0,0,0.04)',
              padding: '1.2rem 1.3rem',
            }}
          >
            <Header
              as="h4"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.4rem' }}
            >
              FST reward token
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
                  basic
                  size="tiny"
                  style={{
                    borderColor: '#C1785A',
                    color: '#C1785A',
                    background: 'rgba(193,120,90,0.05)',
                    borderRadius: 999,
                    marginRight: 6,
                  }}
                >
                  <Icon name="gift" /> FST
                </Label>
                Internal reward token minted by the App contract and tracked
                per account.
              </p>
              <p style={{ marginBottom: 0 }}>
                It can be extended for loyalty, governance voting or pricing
                incentives in advanced versions of the protocol.
              </p>
            </div>
          </Segment>
        </Grid.Column>

        {/* Data contract status + refresh */}
        <Grid.Column>
          <Segment
            style={{
              background: COLOR_BG_LIGHT,
              borderRadius: 14,
              borderTop: '4px solid ' + COLOR_PRIMARY,
              boxShadow: '0 10px 25px rgba(0,0,0,0.04)',
              padding: '1.2rem 1.3rem',
            }}
          >
            <Header
              as="h4"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.6rem' }}
            >
              Data contract status
            </Header>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                alignItems: 'flex-start',
              }}
            >
              <Status status={status} />
              <Button primary size="small" onClick={refreshAccounts}>
                <Icon name="refresh" />
                Refresh balances
              </Button>
            </div>
          </Segment>
        </Grid.Column>
      </Grid>

      {/* === HÀNG DƯỚI: Customers & Airlines song song nhau === */}
      <Grid stackable columns={2}>
        <Grid.Column width={8}>
          <Segment
            raised
            style={{
              background:
                'linear-gradient(135deg, #ffffff 0%, #f4feff 100%)',
              borderRadius: 18,
              borderTop: '5px solid ' + COLOR_PRIMARY,
              boxShadow: '0 16px 40px rgba(0,0,0,0.14)',
              padding: '1.6rem 1.7rem',
            }}
          >
            <Header
              as="h3"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.75rem' }}
            >
              Customers
            </Header>
            {loadCustomerAccounts()}
          </Segment>
        </Grid.Column>

        <Grid.Column width={8}>
          <Segment
            raised
            style={{
              background:
                'linear-gradient(135deg, #ffffff 0%, #f9ffff 100%)',
              borderRadius: 18,
              borderTop: '5px solid ' + COLOR_PRIMARY,
              boxShadow: '0 16px 40px rgba(0,0,0,0.14)',
              padding: '1.6rem 1.7rem',
            }}
          >
            <Header
              as="h3"
              style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.75rem' }}
            >
              Airlines
            </Header>
            {loadAirlineAccounts()}
          </Segment>
        </Grid.Column>
      </Grid>
    </Container>
  );
};

export default Accounts;

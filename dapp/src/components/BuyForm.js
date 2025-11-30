// src/components/BuyForm.js
import React from 'react';
import {
  Form,
  Dropdown,
  Message,
} from 'semantic-ui-react';

const BuyForm = ({
  laading,
  onSubmit,

  airlines,
  airlineAddress,
  onAirlineAddressError,
  handleAirlineAddressChange,

  flights,
  flightName,
  onFlightNameError,
  handleFlightNameChange,

  flightTime,

  fundAmount,
  handleFundAmountChange,
  onFundAmountError,

  fundUnit,
  handleFundUnitChange,

  customers,
  buyer,
  onBuyerError,
  handleBuyerChange,

  // NEW:
  planType,
  handlePlanTypeChange,
}) => {
  // 🔹 Helper rút gọn địa chỉ 0x1234...ABCD
  const formatAddress = (str) => {
    if (str && str.startsWith('0x') && str.length > 20) {
      return `${str.substring(0, 8)}...${str.substring(str.length - 6)}`;
    }
    return str;
  };

  const airlineOptions = airlines.map(a => ({
    key: a,
    text: formatAddress(a),   // dùng text rút gọn
    value: a,                 // value vẫn là full address
  }));

  const flightOptions = flights.map(f => ({
    key: f,
    text: f,
    value: f,
  }));

  const customerOptions = customers.map(c => ({
    key: c,
    text: formatAddress(c),   // rút gọn buyer wallet
    value: c,
  }));

  const fundUnitOptions = [
    { key: 'ether', text: 'Ether', value: 'ether' },
    { key: 'wei', text: 'Wei', value: 'wei' },
  ];

  const planOptions = [
    { key: 'basic', text: 'Basic', value: 'basic' },
    { key: 'standard', text: 'Standard', value: 'standard' },
    { key: 'premium', text: 'Premium', value: 'premium' },
  ];

  return (
    <Form onSubmit={onSubmit} loading={laading}>
      {/* Airline + Buyer */}
      <Form.Group widths="equal">
        <Form.Field required>
          <label>Airline</label>
          <Dropdown
            placeholder="Select airline"
            selection
            fluid
            options={airlineOptions}
            value={airlineAddress}
            onChange={handleAirlineAddressChange}
            className="wallet-dropdown"   // để reuse CSS ellipsis
          />
          {onAirlineAddressError && (
            <Message
              negative
              size="tiny"
              style={{ marginTop: 4 }}
              content={onAirlineAddressError}
            />
          )}
        </Form.Field>

        <Form.Field required>
          <label>Buyer Wallet</label>
          <Dropdown
            placeholder="Select buyer"
            selection
            fluid
            options={customerOptions}
            value={buyer}
            onChange={handleBuyerChange}
            className="wallet-dropdown"   // 🔹 chống tràn text
          />
          {onBuyerError && (
            <Message
              negative
              size="tiny"
              style={{ marginTop: 4 }}
              content={onBuyerError}
            />
          )}
        </Form.Field>
      </Form.Group>

      {/* Flight + time */}
      <Form.Group widths="equal">
        <Form.Field required>
          <label>Flight</label>
          <Dropdown
            placeholder="Select flight"
            selection
            fluid
            options={flightOptions}
            value={flightName}
            onChange={handleFlightNameChange}
          />
          {onFlightNameError && (
            <Message
              negative
              size="tiny"
              style={{ marginTop: 4 }}
              content={onFlightNameError}
            />
          )}
        </Form.Field>

        <Form.Field>
          <label>Departure Time</label>
          <input
            readOnly
            value={flightTime}
            placeholder="Auto-filled once flight is selected"
          />
        </Form.Field>
      </Form.Group>

      {/* Plan + Coverage amount */}
      <Form.Group widths="equal">
        <Form.Field>
          <label>Plan type</label>
          <Dropdown
            selection
            fluid
            options={planOptions}
            value={planType}
            onChange={handlePlanTypeChange}
          />
          <div style={{ fontSize: 11, opacity: 0.8, marginTop: 4 }}>
            Demo:&nbsp;
            <b>Basic</b> ≈ 0.3 ETH,&nbsp;
            <b>Standard</b> ≈ 0.7 ETH,&nbsp;
            <b>Premium</b> ≈ 1.0 ETH.
            <br />
            Contract limit: <b>max 1.0 ETH</b> per policy. Higher values will be rejected on-chain.
          </div>
        </Form.Field>

        <Form.Field required>
          <label>Coverage amount (max 1 ETH per policy)</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="number"
              min="0"
              max={fundUnit === 'ether' ? '1' : undefined}
              step="0.1"
              value={fundAmount}
              onChange={handleFundAmountChange}
              placeholder="Enter amount"
              style={{ flex: 1 }}
            />
            <Dropdown
              selection
              options={fundUnitOptions}
              value={fundUnit}
              onChange={handleFundUnitChange}
              style={{ minWidth: 110 }}
            />
          </div>
          {onFundAmountError && (
            <Message
              negative
              size="tiny"
              style={{ marginTop: 4 }}
              content={onFundAmountError}
            />
          )}
          {fundUnit === 'ether' && (
            <div style={{ fontSize: 11, opacity: 0.75, marginTop: 4 }}>
              Note: the smart contract enforces a maximum of 1.0 ETH per policy.
            </div>
          )}
        </Form.Field>
      </Form.Group>

      <Form.Button primary>
        Buy Insurance
      </Form.Button>
    </Form>
  );
};

export default BuyForm;

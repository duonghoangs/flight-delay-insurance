// src/components/Events.js hoặc EventTabs.js
import React, { useState } from 'react';
import {
  Container,
  Header,
  Tab,
  Input,
  Segment,
} from 'semantic-ui-react';
import { Table as EventsTable } from './Table';

// Palette đồng bộ với app
const COLOR_BG_LIGHT = '#bcfefe';
const COLOR_PRIMARY = '#2d99ae';
const COLOR_TEXT_MAIN = '#305669';

const Events = ({ events }) => {
  const [search, setSearch] = useState('');

  const safeEvents = events || [];

  const handleSearchChange = (e, data) => {
    const value = data.value;
    setSearch(value);
  };

  const filterEvents = () => {
    if (!search) return safeEvents;

    const q = search.toLowerCase();
    return safeEvents.filter(function (ev) {
      const eventName = (ev.event || '').toLowerCase();
      const txHash = (ev.txHash || '').toLowerCase();
      const params = (ev.params || '').toLowerCase();
      return (
        eventName.indexOf(q) !== -1 ||
        txHash.indexOf(q) !== -1 ||
        params.indexOf(q) !== -1
      );
    });
  };

  const formatEvents = (rawEvents) => {
    return rawEvents.map(function (e) {
      var params = (e.params || '').replace(/,/g, ' ');
      params = params.replace(/:/g, ': ');

      // Truncate params để log quá dài không làm vỡ UI
      var maxLen = 260;
      if (params.length > maxLen) {
        params = params.substring(0, maxLen) + '…';
      }

      var txHashShort =
        e.txHash && e.txHash.length > 20
          ? e.txHash.substring(0, 9) +
            '...' +
            e.txHash.substring(e.txHash.length - 8)
          : e.txHash || '';

      return {
        event: e.event,
        txHash: txHashShort,
        params: params,
      };
    });
  };

  const filtered = filterEvents();
  const formatted = formatEvents(filtered);

  return (
    <Container style={{ paddingTop: '0.5rem', paddingBottom: '0.5rem' }}>
      {/* Search + count */}
      <div
        style={{
          marginBottom: '0.9rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <Header
          as="h4"
          style={{ color: COLOR_TEXT_MAIN, margin: 0 }}
        >
          Events ({formatted.length})
        </Header>
        <Input
          size="small"
          icon="search"
          placeholder="Search by event, tx or details..."
          value={search}
          onChange={handleSearchChange}
          style={{ maxWidth: 360 }}
        />
      </div>

      {/* Bảng events trong card đẹp hơn */}
      <Segment
        raised
        style={{
          padding: '0.4rem 0.6rem 0.7rem 0.6rem',
          borderRadius: 16,
          background: '#ffffff',
          borderTop: '4px solid ' + COLOR_PRIMARY,
          boxShadow: '0 10px 25px rgba(0,0,0,0.06)',
          overflowX: 'auto', // tránh bảng bị tràn
        }}
      >
        {formatted.length === 0 ? (
          <div
            style={{
              padding: '0.8rem 0.4rem',
              fontSize: 12,
              color: COLOR_TEXT_MAIN,
              opacity: 0.8,
            }}
          >
            No events to display yet. Interact with the dApp (register airlines,
            fund, buy insurance, fetch flight status...) to see on-chain events
            here.
          </div>
        ) : (
          <EventsTable
            header={['Event', 'Transaction ID', 'Details']}
            body={formatted}
          />
        )}
      </Segment>
    </Container>
  );
};

const EventTabs = ({ appEvents, dataEvents }) => {
  // đảo chiều nhưng không mutate props
  const appEv = appEvents ? appEvents.slice().reverse() : [];
  const dataEv = dataEvents ? dataEvents.slice().reverse() : [];

  const eventPanes = [
    {
      menuItem: 'App Events',
      render: function () {
        return (
          <Tab.Pane attached={false}>
            <Events events={appEv} />
          </Tab.Pane>
        );
      },
    },
    {
      menuItem: 'Data Events',
      render: function () {
        return (
          <Tab.Pane attached={false}>
            <Events events={dataEv} />
          </Tab.Pane>
        );
      },
    },
  ];

  return (
    <Container
      style={{
        marginTop: '2.7rem',
        marginBottom: '3.5rem',
        maxWidth: 1160,
      }}
    >
      <Header
        as="h2"
        style={{ color: COLOR_TEXT_MAIN, marginBottom: '0.5rem' }}
      >
        On-chain Events
      </Header>
      <Header.Subheader
        style={{ color: COLOR_TEXT_MAIN, opacity: 0.8 }}
      >
        Inspect App contract and Data contract events – useful for debugging,
        tracing oracle calls and auditing dApp behavior.
      </Header.Subheader>

      <Tab
        panes={eventPanes}
        menu={{
          pointing: true,
          secondary: true,
          color: 'blue', // Semantic UI màu preset, không nhận hex
        }}
        style={{ marginTop: '1.5rem' }}
      />
    </Container>
  );
};

export default EventTabs;

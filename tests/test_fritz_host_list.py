"""Verify bulk FRITZ!Box discovery and the legacy fallback."""

import ipaddress
from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import Mock

from test_manual_internet import methods


class FritzHostListTests(TestCase):
    def setUp(self):
        names = {
            "_get_active_hosts", "_get_host_attributes", "_fill_host_address_details",
            "_item_value", "_as_bool", "_validate_connection",
        }
        scope = methods("fritz.py", names, {"ipaddress": ipaddress, "_LOGGER": Mock()})
        scanner_class = type("Scanner", (), {name: scope[name] for name in names})
        self.scanner = scanner_class()
        self.scanner.excluded = set()
        self.scanner.networks = (ipaddress.ip_network("192.0.2.0/24"),)
        self.scanner._format_mac = lambda value: value
        self.scanner._clean_string = lambda value: value
        self.hosts = Mock()
        self.scanner._create_hosts_client = Mock(return_value=self.hosts)

    def test_bulk_list_preserves_guest_and_only_queries_active_missing_details(self):
        self.hosts.get_hosts_attributes.return_value = [
            {"Active": "1", "IPAddress": "198.51.100.1", "MACAddress": "02:00:00:00:00:01",
             "X_AVM-DE_Guest": "1", "HostName": "Guest"},
            {"Active": "0", "IPAddress": "192.0.2.2", "MACAddress": "02:00:00:00:00:02"},
        ]
        self.hosts.get_specific_host_entry.return_value = {
            "NewIPAddress": "198.51.100.1", "NewAddressSource": "DHCP",
            "NewLeaseTimeRemaining": 3600,
        }
        host, = self.scanner._get_active_hosts(self.hosts)
        self.assertTrue(host["guest"])
        self.assertEqual((host["address_source"], host["lease_time_remaining"]), ("DHCP", 3600))
        self.hosts.get_hosts_attributes.assert_called_once_with()
        self.hosts.get_specific_host_entry.assert_called_once_with("02:00:00:00:00:01")
        self.hosts.get_active_hosts.assert_not_called()

    def test_empty_list_is_valid_but_unsupported_list_falls_back(self):
        self.hosts.get_hosts_attributes.return_value = []
        self.assertEqual(self.scanner._get_active_hosts(self.hosts), [])
        self.hosts.get_active_hosts.assert_not_called()
        self.hosts.get_hosts_attributes.side_effect = RuntimeError("Unsupported action")
        self.assertIs(self.scanner._get_active_hosts(self.hosts), self.hosts.get_active_hosts.return_value)
        self.hosts.get_active_hosts.assert_called_once_with()

    def test_validation_does_not_read_hosts(self):
        self.scanner._validate_connection()
        self.hosts.fc.call_action.assert_called_once_with("Hosts1", "GetHostNumberOfEntries")
        self.hosts.get_hosts_attributes.assert_not_called()
        self.hosts.get_active_hosts.assert_not_called()

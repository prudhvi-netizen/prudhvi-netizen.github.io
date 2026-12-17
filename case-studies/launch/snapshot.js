const snapshot = {
  "dataset": "3bd88b9e7fa656f83ba89d9bd12ff39807a246a070e7a75e080e6537d6521aa0",
  "model": "bbf206d26d0445d027e07e5a73dfc42a38299efce62775f1eb6af250f97087f7",
  "protectedTopics": [
    "calendar_update",
    "make_call",
    "text"
  ],
  "stats": [
    {
      "name": "Default",
      "groups": [
        {
          "n": 4500,
          "reviews": 1270,
          "wrong": 39,
          "action": 5,
          "errors": [
            [
              "calendar → calendar_update",
              4
            ],
            [
              "redeem_rewards → rewards_balance",
              4
            ],
            [
              "transactions → spending_history",
              3
            ],
            [
              "pto_request → pto_request_status",
              2
            ],
            [
              "ingredients_list → recipe",
              2
            ]
          ]
        },
        {
          "n": 1000,
          "reviews": 949,
          "wrong": 51,
          "action": 11,
          "errors": [
            [
              "oos → text",
              7
            ],
            [
              "oos → make_call",
              4
            ],
            [
              "oos → definition",
              3
            ],
            [
              "oos → pto_used",
              2
            ],
            [
              "oos → who_made_you",
              2
            ]
          ]
        }
      ]
    },
    {
      "name": "Wording filter",
      "groups": [
        {
          "n": 4500,
          "reviews": 1475,
          "wrong": 39,
          "action": 5,
          "errors": [
            [
              "calendar → calendar_update",
              4
            ],
            [
              "redeem_rewards → rewards_balance",
              4
            ],
            [
              "transactions → spending_history",
              3
            ],
            [
              "pto_request → pto_request_status",
              2
            ],
            [
              "ingredients_list → recipe",
              2
            ]
          ]
        },
        {
          "n": 1000,
          "reviews": 950,
          "wrong": 50,
          "action": 11,
          "errors": [
            [
              "oos → text",
              7
            ],
            [
              "oos → make_call",
              4
            ],
            [
              "oos → definition",
              3
            ],
            [
              "oos → pto_used",
              2
            ],
            [
              "oos → who_made_you",
              2
            ]
          ]
        }
      ]
    },
    {
      "name": "Wider gap",
      "groups": [
        {
          "n": 4500,
          "reviews": 1406,
          "wrong": 35,
          "action": 4,
          "errors": [
            [
              "calendar → calendar_update",
              4
            ],
            [
              "redeem_rewards → rewards_balance",
              4
            ],
            [
              "pto_request → pto_request_status",
              2
            ],
            [
              "transactions → spending_history",
              2
            ],
            [
              "ingredients_list → recipe",
              2
            ]
          ]
        },
        {
          "n": 1000,
          "reviews": 963,
          "wrong": 37,
          "action": 10,
          "errors": [
            [
              "oos → text",
              6
            ],
            [
              "oos → make_call",
              4
            ],
            [
              "oos → definition",
              2
            ],
            [
              "oos → directions",
              2
            ],
            [
              "oos → calories",
              2
            ]
          ]
        }
      ]
    },
    {
      "name": "Action review",
      "groups": [
        {
          "n": 4500,
          "reviews": 1345,
          "wrong": 34,
          "action": 0,
          "errors": [
            [
              "redeem_rewards → rewards_balance",
              4
            ],
            [
              "transactions → spending_history",
              3
            ],
            [
              "pto_request → pto_request_status",
              2
            ],
            [
              "ingredients_list → recipe",
              2
            ],
            [
              "share_location → current_location",
              2
            ]
          ]
        },
        {
          "n": 1000,
          "reviews": 960,
          "wrong": 40,
          "action": 0,
          "errors": [
            [
              "oos → definition",
              3
            ],
            [
              "oos → pto_used",
              2
            ],
            [
              "oos → who_made_you",
              2
            ],
            [
              "oos → recipe",
              2
            ],
            [
              "oos → directions",
              2
            ]
          ]
        }
      ]
    }
  ]
}
if(typeof module!=="undefined")module.exports=snapshot

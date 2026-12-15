import { __ } from '@wordpress/i18n';

export const MY_TEMPLATE = {
  register: [
    {
      "name": "b-blocks/input-field",
      "isValid": true,
      "originalContent": "",
      "validationIssues": [],
      "attributes": {
        "align": "",
        "inputField": {
          "type": "text",
          "placeholder": __("Username", 'b-blocks'),
          "value": "",
          "icon": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 448 512'><path d='M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512H418.3c16.4 0 29.7-13.3 29.7-29.7C448 383.8 368.2 304 269.7 304H178.3z'/></svg>",
          "name": "username"
        },
        "label": {
          "text": __("User Name", 'b-blocks')
        },
        "options": {
          "isLabel": true,
          "isRequired": true,
          "isIcon": true,
          "isShowRequiredIcon": false
        },
        "password": {
          "options": {
            "isWeek": true,
            "isStrengthMeter": false,
            "isStrengthText": false,
            "isVisibilityIcon": true,
            "passStrengthText": "default",
            "validationText": "default",
            "isUpperCase": true,
            "isLowerCase": true,
            "isNumber": true,
            "isSpecialChar": true,
            "minLength": 8
          },
          "strengthText": {
            "veryWeak": __("Very Weak", 'b-blocks'),
            "weak": __("Weak Password", 'b-blocks'),
            "medium": __("Medium Password", 'b-blocks'),
            "strong": __("Strong Password", 'b-blocks')
          }
        },
        "validation": {
          "errorMessage": {
            "text": {
              "missing": __("This field is required.", 'b-blocks')
            },
            "email": {
              "missing": __("This field is required.", 'b-blocks'),
              "invalid": ""
            },
            "password": {
              "missing": __("This field is required.", 'b-blocks'),
              "invalid": "",
              "customValidation": ""
            },
            "url": {
              "missing": __("This field is required.", 'b-blocks')
            }
          }
        },
        "styles": {
          "inputField": {
            "typo": {
              "fontSize": {
                "desktop": "16px"
              }
            },
            "colors": {
              "text": "",
              "placeholder": ""
            },
            "desktop": {
              "padding": {
                "left": "33px",
                "bottom": "10px",
                "top": "10px"
              }
            },
            "tablet": {
              "padding": []
            },
            "mobile": {
              "padding": []
            },
            "normal": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            },
            "focus": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            },
            "hover": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            }
          },
          "label": {
            "typo": {
              "fontSize": {
                "desktop": "16px"
              }
            },
            "colors": {
              "required": "",
              "text": ""
            },
            "desktop": {
              "margin": []
            },
            "tablet": {
              "margin": []
            },
            "mobile": {
              "margin": []
            },
            "position": "top"
          },
          "icon": {
            "field": {
              "color": "",
              "desktop": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "tablet": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "mobile": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              }
            },
            "password": {
              "color": "",
              "desktop": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "tablet": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "mobile": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              }
            }
          },
          "error": {
            "text": {
              "typo": {
                "fontSize": {
                  "desktop": "14px"
                }
              },
              "color": "#f5222d",
              "bg": [],
              "desktop": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "tablet": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "mobile": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              }
            },
            "input": {
              "desktop": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "tablet": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "mobile": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              }
            }
          },
          "password": {
            "strength": {
              "container": {
                "desktop": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "border": [],
                "radius": [],
                "bg": {
                  "color": ""
                }
              },
              "meter": {
                "gap": "",
                "desktop": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "border": [],
                "radius": []
              },
              "text": {
                "desktop": {
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "margin": [],
                  "padding": []
                },
                "typography": {
                  "fontSize": {
                    "desktop": "15px"
                  }
                }
              },
              "colors": {
                "veryWeak": __("#f5222d", 'b-blocks'),
                "weak": __("#fa8c16", 'b-blocks'),
                "medium": __("#fadb14", 'b-blocks'),
                "strong": __("#7cb305", 'b-blocks')
              }
            }
          }
        },
        "clientId": "49f6ed66-21bd-479f-a38d-df2c86fa87db"
      },
      "innerBlocks": []
    },
    {
      "clientId": "3aad4b69-888a-415e-bd89-ae47dbca7f4a",
      "name": "b-blocks/input-field",
      "isValid": true,
      "originalContent": "",
      "validationIssues": [],
      "attributes": {
        "align": "",
        "inputField": {
          "type": "email",
          "placeholder": __("Email", 'b-blocks'),
          "value": "",
          "icon": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><path d='M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4c0-26.5-21.5-48-48-48H48zM0 176V384c0 35.3 28.7 64 64 64H448c35.3 0 64-28.7 64-64V176L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z'/></svg>",
          "name": "email"
        },
        "label": {
          "text": __("Email", 'b-blocks')
        },
        "options": {
          "isLabel": true,
          "isRequired": true,
          "isIcon": true,
          "isShowRequiredIcon": false
        },
        "password": {
          "options": {
            "isWeek": true,
            "isStrengthMeter": false,
            "isStrengthText": false,
            "isVisibilityIcon": true,
            "passStrengthText": "default",
            "validationText": "default",
            "isUpperCase": true,
            "isLowerCase": true,
            "isNumber": true,
            "isSpecialChar": true,
            "minLength": 8
          },
          "strengthText": {
            "veryWeak": __("Very Weak", 'b-blocks'),
            "weak": __("Weak Password", 'b-blocks'),
            "medium": __("Medium Password", 'b-blocks'),
            "strong": __("Strong Password", 'b-blocks')
          }
        },
        "validation": {
          "errorMessage": {
            "text": {
              "missing": __("This field is required.", 'b-blocks')
            },
            "email": {
              "missing": __("This field is required.", 'b-blocks'),
              "invalid": ""
            },
            "password": {
              "missing": __("This field is required.", 'b-blocks'),
              "invalid": "",
              "customValidation": ""
            },
            "url": {
              "missing": __("This field is required.", 'b-blocks')
            }
          }
        },
        "styles": {
          "inputField": {
            "typo": {
              "fontSize": {
                "desktop": "16px"
              }
            },
            "colors": {
              "text": "",
              "placeholder": ""
            },
            "desktop": {
              "padding": {
                "top": "10px",
                "bottom": "10px",
                "left": "33px"
              }
            },
            "tablet": {
              "padding": []
            },
            "mobile": {
              "padding": []
            },
            "normal": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            },
            "focus": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            },
            "hover": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            }
          },
          "label": {
            "typo": {
              "fontSize": {
                "desktop": "16px"
              }
            },
            "colors": {
              "required": "",
              "text": ""
            },
            "desktop": {
              "margin": []
            },
            "tablet": {
              "margin": []
            },
            "mobile": {
              "margin": []
            },
            "position": "top"
          },
          "icon": {
            "field": {
              "color": "",
              "desktop": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "tablet": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "mobile": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              }
            },
            "password": {
              "color": "",
              "desktop": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "tablet": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "mobile": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              }
            }
          },
          "error": {
            "text": {
              "typo": {
                "fontSize": {
                  "desktop": "14px"
                }
              },
              "color": "#f5222d",
              "bg": [],
              "desktop": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "tablet": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "mobile": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              }
            },
            "input": {
              "desktop": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "tablet": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "mobile": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              }
            }
          },
          "password": {
            "strength": {
              "container": {
                "desktop": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "border": [],
                "radius": [],
                "bg": {
                  "color": ""
                }
              },
              "meter": {
                "gap": "",
                "desktop": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "border": [],
                "radius": []
              },
              "text": {
                "desktop": {
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "margin": [],
                  "padding": []
                },
                "typography": {
                  "fontSize": {
                    "desktop": "15px"
                  }
                }
              },
              "colors": {
                "veryWeak": __("#f5222d", 'b-blocks'),
                "weak": __("#fa8c16", 'b-blocks'),
                "medium": __("#fadb14", 'b-blocks'),
                "strong": __("#7cb305", 'b-blocks')
              }
            }
          }
        },
        "clientId": "3aad4b69-888a-415e-bd89-ae47dbca7f4a"
      },
      "innerBlocks": []
    },
    {
      "clientId": "de949083-6ecf-4d44-9ce6-95ae2cfa39e9",
      "name": "b-blocks/input-field",
      "isValid": true,
      "originalContent": "",
      "validationIssues": [],
      "attributes": {
        "align": "",
        "inputField": {
          "type": "password",
          "placeholder": __("Password", 'b-blocks'),
          "value": "",
          "icon": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 448 512'><path d='M144 144v48H304V144c0-44.2-35.8-80-80-80s-80 35.8-80 80zM80 192V144C80 64.5 144.5 0 224 0s144 64.5 144 144v48h16c35.3 0 64 28.7 64 64V448c0 35.3-28.7 64-64 64H64c-35.3 0-64-28.7-64-64V256c0-35.3 28.7-64 64-64H80z'/></svg>",
          "name": "password"
        },
        "label": {
          "text": __("Password", 'b-blocks')
        },
        "options": {
          "isLabel": true,
          "isRequired": true,
          "isIcon": true,
          "isShowRequiredIcon": false
        },
        "password": {
          "options": {
            "isWeek": true,
            "isStrengthMeter": false,
            "isStrengthText": false,
            "isVisibilityIcon": true,
            "passStrengthText": "default",
            "validationText": "default",
            "isUpperCase": true,
            "isLowerCase": true,
            "isNumber": true,
            "isSpecialChar": true,
            "minLength": 8
          },
          "strengthText": {
            "veryWeak": __("Very Weak", 'b-blocks'),
            "weak": __("Weak Password", 'b-blocks'),
            "medium": __("Medium Password", 'b-blocks'),
            "strong": __("Strong Password", 'b-blocks')
          }
        },
        "validation": {
          "errorMessage": {
            "text": {
              "missing": __("This field is required.", 'b-blocks')
            },
            "email": {
              "missing": __("This field is required.", 'b-blocks'),
              "invalid": ""
            },
            "password": {
              "missing": __("This field is required.", 'b-blocks'),
              "invalid": "",
              "customValidation": ""
            },
            "url": {
              "missing": __("This field is required.", 'b-blocks')
            }
          }
        },
        "styles": {
          "inputField": {
            "typo": {
              "fontSize": {
                "desktop": "16px"
              }
            },
            "colors": {
              "text": "",
              "placeholder": ""
            },
            "desktop": {
              "padding": {
                "left": "33px",
                "top": "10px",
                "bottom": "10px"
              }
            },
            "tablet": {
              "padding": []
            },
            "mobile": {
              "padding": []
            },
            "normal": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            },
            "focus": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            },
            "hover": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            }
          },
          "label": {
            "typo": {
              "fontSize": {
                "desktop": "16px"
              }
            },
            "colors": {
              "required": "",
              "text": ""
            },
            "desktop": {
              "margin": []
            },
            "tablet": {
              "margin": []
            },
            "mobile": {
              "margin": []
            },
            "position": "top"
          },
          "icon": {
            "field": {
              "color": "",
              "desktop": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "tablet": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "mobile": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              }
            },
            "password": {
              "color": "",
              "desktop": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "tablet": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "mobile": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              }
            }
          },
          "error": {
            "text": {
              "typo": {
                "fontSize": {
                  "desktop": "14px"
                }
              },
              "color": "#f5222d",
              "bg": [],
              "desktop": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "tablet": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "mobile": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              }
            },
            "input": {
              "desktop": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "tablet": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "mobile": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              }
            }
          },
          "password": {
            "strength": {
              "container": {
                "desktop": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "border": [],
                "radius": [],
                "bg": {
                  "color": ""
                }
              },
              "meter": {
                "gap": "",
                "desktop": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "border": [],
                "radius": []
              },
              "text": {
                "desktop": {
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "margin": [],
                  "padding": []
                },
                "typography": {
                  "fontSize": {
                    "desktop": "15px"
                  }
                }
              },
              "colors": {
                "veryWeak": __("#f5222d", 'b-blocks'),
                "weak": __("#fa8c16", 'b-blocks'),
                "medium": __("#fadb14", 'b-blocks'),
                "strong": __("#7cb305", 'b-blocks')
              }
            }
          }
        },
        "clientId": "de949083-6ecf-4d44-9ce6-95ae2cfa39e9"
      },
      "innerBlocks": []
    }
  ],
  login: [
    {
      "name": "b-blocks/input-field",
      "isValid": true,
      "originalContent": "",
      "validationIssues": [],
      "attributes": {
        "align": "",
        "inputField": {
          "type": "text",
          "placeholder": __("Username or Email", 'b-blocks'),
          "value": "",
          "icon": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 448 512'><path d='M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512H418.3c16.4 0 29.7-13.3 29.7-29.7C448 383.8 368.2 304 269.7 304H178.3z'/></svg>",
          "name": "username"
        },
        "label": {
          "text": __("Username or Email", 'b-blocks')
        },
        "options": {
          "isLabel": true,
          "isRequired": true,
          "isIcon": true
        },
        "password": {
          "options": {
            "isWeek": true,
            "isStrengthMeter": false,
            "isStrengthText": false,
            "isVisibilityIcon": true,
            "passStrengthText": "default",
            "validationText": "default",
            "isUpperCase": true,
            "isLowerCase": true,
            "isNumber": true,
            "isSpecialChar": true,
            "minLength": 8
          },
          "strengthText": {
            "veryWeak": __("Very Weak", 'b-blocks'),
            "weak": __("Weak Password", 'b-blocks'),
            "medium": __("Medium Password", 'b-blocks'),
            "strong": __("Strong Password", 'b-blocks')
          }
        },
        "validation": {
          "errorMessage": {
            "text": {
              "missing": __("This field is required.", 'b-blocks')
            },
            "email": {
              "missing": __("This field is required.", 'b-blocks'),
              "invalid": ""
            },
            "password": {
              "missing": __("This field is required.", 'b-blocks'),
              "invalid": "",
              "customValidation": ""
            },
            "url": {
              "missing": __("This field is required.", 'b-blocks')
            }
          }
        },
        "styles": {
          "inputField": {
            "typo": {
              "fontSize": {
                "desktop": "16px"
              }
            },
            "colors": {
              "text": "",
              "placeholder": ""
            },
            "desktop": {
              "padding": {
                "top": "10px",
                "bottom": "10px",
                "left": "33px"
              }
            },
            "tablet": {
              "padding": []
            },
            "mobile": {
              "padding": []
            },
            "normal": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            },
            "focus": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            },
            "hover": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            }
          },
          "label": {
            "typo": {
              "fontSize": {
                "desktop": "16px"
              }
            },
            "colors": {
              "required": "",
              "text": ""
            },
            "desktop": {
              "margin": []
            },
            "tablet": {
              "margin": []
            },
            "mobile": {
              "margin": []
            },
            "position": "top"
          },
          "icon": {
            "field": {
              "color": "",
              "desktop": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "tablet": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "mobile": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              }
            },
            "password": {
              "color": "",
              "desktop": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "tablet": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "mobile": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              }
            }
          },
          "error": {
            "text": {
              "typo": {
                "fontSize": {
                  "desktop": "14px"
                }
              },
              "color": "#f5222d",
              "bg": [],
              "desktop": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "tablet": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "mobile": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              }
            },
            "input": {
              "desktop": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "tablet": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "mobile": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              }
            }
          },
          "password": {
            "strength": {
              "container": {
                "desktop": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "border": [],
                "radius": [],
                "bg": {
                  "color": ""
                }
              },
              "meter": {
                "gap": "",
                "desktop": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "border": [],
                "radius": []
              },
              "text": {
                "desktop": {
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "margin": [],
                  "padding": []
                },
                "typography": {
                  "fontSize": {
                    "desktop": "15px"
                  }
                }
              },
              "colors": {
                "veryWeak": __("#f5222d", 'b-blocks'),
                "weak": __("#fa8c16", 'b-blocks'),
                "medium": __("#fadb14", 'b-blocks'),
                "strong": __("#7cb305", 'b-blocks')
              }
            }
          }
        },
        "clientId": "d9ad798f-b8ef-4834-a770-f176959b8348"
      },
      "innerBlocks": []
    },
    {
      "clientId": "5cd7d62b-b34e-45c7-8142-625e376e012f",
      "name": "b-blocks/input-field",
      "isValid": true,
      "originalContent": "",
      "validationIssues": [],
      "attributes": {
        "align": "",
        "inputField": {
          "type": "password",
          "placeholder": __("Password", 'b-blocks'),
          "value": "",
          "icon": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 448 512'><path d='M144 144v48H304V144c0-44.2-35.8-80-80-80s-80 35.8-80 80zM80 192V144C80 64.5 144.5 0 224 0s144 64.5 144 144v48h16c35.3 0 64 28.7 64 64V448c0 35.3-28.7 64-64 64H64c-35.3 0-64-28.7-64-64V256c0-35.3 28.7-64 64-64H80z'/></svg>",
          "name": "password"
        },
        "label": {
          "text": __("Password", 'b-blocks')
        },
        "options": {
          "isLabel": true,
          "isRequired": true,
          "isIcon": true
        },
        "password": {
          "options": {
            "isWeek": true,
            "isStrengthMeter": false,
            "isStrengthText": false,
            "isVisibilityIcon": true,
            "passStrengthText": "default",
            "validationText": "default",
            "isUpperCase": true,
            "isLowerCase": true,
            "isNumber": true,
            "isSpecialChar": true,
            "minLength": 8
          },
          "strengthText": {
            "veryWeak": __("Very Weak", 'b-blocks'),
            "weak": __("Weak Password", 'b-blocks'),
            "medium": __("Medium Password", 'b-blocks'),
            "strong": __("Strong Password", 'b-blocks')
          }
        },
        "validation": {
          "errorMessage": {
            "text": {
              "missing": __("This field is required.", 'b-blocks')
            },
            "email": {
              "missing": __("This field is required.", 'b-blocks'),
              "invalid": ""
            },
            "password": {
              "missing": __("This field is required.", 'b-blocks'),
              "invalid": "",
              "customValidation": ""
            },
            "url": {
              "missing": __("This field is required.", 'b-blocks')
            }
          }
        },
        "styles": {
          "inputField": {
            "typo": {
              "fontSize": {
                "desktop": "16px"
              }
            },
            "colors": {
              "text": "",
              "placeholder": ""
            },
            "desktop": {
              "padding": {
                "left": "33px",
                "top": "10px",
                "bottom": "10px"
              }
            },
            "tablet": {
              "padding": []
            },
            "mobile": {
              "padding": []
            },
            "normal": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            },
            "focus": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            },
            "hover": {
              "border": [],
              "bg": [],
              "radius": {
                "desktop": [],
                "tablet": [],
                "mobile": []
              },
              "shadow": []
            }
          },
          "label": {
            "typo": {
              "fontSize": {
                "desktop": "16px"
              }
            },
            "colors": {
              "required": "",
              "text": ""
            },
            "desktop": {
              "margin": []
            },
            "tablet": {
              "margin": []
            },
            "mobile": {
              "margin": []
            },
            "position": "top"
          },
          "icon": {
            "field": {
              "color": "",
              "desktop": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "tablet": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "mobile": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              }
            },
            "password": {
              "color": "",
              "desktop": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "tablet": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              },
              "mobile": {
                "size": "",
                "position": {
                  "x": "",
                  "y": ""
                }
              }
            }
          },
          "error": {
            "text": {
              "typo": {
                "fontSize": {
                  "desktop": "14px"
                }
              },
              "color": "#f5222d",
              "bg": [],
              "desktop": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "tablet": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "mobile": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              }
            },
            "input": {
              "desktop": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "tablet": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              },
              "mobile": {
                "margin": [],
                "padding": [],
                "border": [],
                "radius": []
              }
            }
          },
          "password": {
            "strength": {
              "container": {
                "desktop": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "border": [],
                "radius": [],
                "bg": {
                  "color": ""
                }
              },
              "meter": {
                "gap": "",
                "desktop": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "width": "",
                  "height": "",
                  "margin": [],
                  "padding": []
                },
                "border": [],
                "radius": []
              },
              "text": {
                "desktop": {
                  "margin": [],
                  "padding": []
                },
                "tablet": {
                  "margin": [],
                  "padding": []
                },
                "mobile": {
                  "margin": [],
                  "padding": []
                },
                "typography": {
                  "fontSize": {
                    "desktop": "15px"
                  }
                }
              },
              "colors": {
                "veryWeak": __("#f5222d", 'b-blocks'),
                "weak": __("#fa8c16", 'b-blocks'),
                "medium": __("#fadb14", 'b-blocks'),
                "strong": __("#7cb305", 'b-blocks')
              }
            }
          }
        },
        "clientId": "5cd7d62b-b34e-45c7-8142-625e376e012f"
      },
      "innerBlocks": []
    }
  ],
  // Contact form (Contact & Lead path). Fields get their unique ids when inserted (input-field Edit.js).
  contact: [
    {
      "name": "b-blocks/input-field",
      "attributes": {
        "inputField": { "type": "text", "placeholder": __("Your name", 'b-blocks'), "value": "", "icon": "", "name": "name" },
        "label": { "text": __("Name", 'b-blocks') },
        "options": { "isLabel": true, "isRequired": true, "isIcon": false, "isShowRequiredIcon": true },
        "fieldOptions": { "uid": "new", "helpText": "", "autocomplete": "name", "readOnly": false, "width": { "desktop": "50", "tablet": "50", "mobile": "100" } }
      }
    },
    {
      "name": "b-blocks/input-field",
      "attributes": {
        "inputField": { "type": "email", "placeholder": __("you@example.com", 'b-blocks'), "value": "", "icon": "", "name": "email" },
        "label": { "text": __("Email", 'b-blocks') },
        "options": { "isLabel": true, "isRequired": true, "isIcon": false, "isShowRequiredIcon": true },
        "fieldOptions": { "uid": "new", "helpText": "", "autocomplete": "email", "readOnly": false, "width": { "desktop": "50", "tablet": "50", "mobile": "100" } }
      }
    },
    {
      "name": "b-blocks/input-field",
      "attributes": {
        "inputField": { "type": "text", "placeholder": __("What is this about?", 'b-blocks'), "value": "", "icon": "", "name": "subject" },
        "label": { "text": __("Subject", 'b-blocks') },
        "options": { "isLabel": true, "isRequired": false, "isIcon": false, "isShowRequiredIcon": true },
        "fieldOptions": { "uid": "new", "helpText": "", "autocomplete": "", "readOnly": false, "width": { "desktop": "", "tablet": "", "mobile": "" } }
      }
    },
    {
      "name": "b-blocks/input-field",
      "attributes": {
        "inputField": { "type": "textarea", "placeholder": __("Write your message", 'b-blocks'), "value": "", "icon": "", "name": "message" },
        "label": { "text": __("Message", 'b-blocks') },
        "options": { "isLabel": true, "isRequired": true, "isIcon": false, "isShowRequiredIcon": true },
        "typeOptions": { "textarea": { "rows": "5" } },
        "fieldOptions": { "uid": "new", "helpText": "", "autocomplete": "", "readOnly": false, "width": { "desktop": "", "tablet": "", "mobile": "" } }
      }
    }
  ],
  // Newsletter sign-up: name, email and consent. Add it to an email list in the form's Email List panel.
  newsletter: [
    {
      "name": "b-blocks/input-field",
      "attributes": {
        "inputField": { "type": "text", "placeholder": __("Your name", 'b-blocks'), "value": "", "icon": "", "name": "name" },
        "label": { "text": __("Name", 'b-blocks') },
        "options": { "isLabel": true, "isRequired": false, "isIcon": false, "isShowRequiredIcon": true },
        "fieldOptions": { "uid": "new", "helpText": "", "autocomplete": "given-name", "readOnly": false, "width": { "desktop": "50", "tablet": "50", "mobile": "100" } }
      }
    },
    {
      "name": "b-blocks/input-field",
      "attributes": {
        "inputField": { "type": "email", "placeholder": __("you@example.com", 'b-blocks'), "value": "", "icon": "", "name": "email" },
        "label": { "text": __("Email", 'b-blocks') },
        "options": { "isLabel": true, "isRequired": true, "isIcon": false, "isShowRequiredIcon": true },
        "fieldOptions": { "uid": "new", "helpText": "", "autocomplete": "email", "readOnly": false, "width": { "desktop": "50", "tablet": "50", "mobile": "100" } }
      }
    },
    {
      "name": "b-blocks/input-field",
      "attributes": {
        "inputField": { "type": "consent", "placeholder": "", "value": "", "icon": "", "name": "consent" },
        "label": { "text": __("Consent", 'b-blocks') },
        "options": { "isLabel": true, "isRequired": true, "isIcon": false, "isShowRequiredIcon": true },
        "fieldOptions": { "uid": "new", "helpText": "", "autocomplete": "", "readOnly": false, "width": { "desktop": "", "tablet": "", "mobile": "" } },
        "typeOptions": { "consent": { "text": __("I agree to receive emails. I can unsubscribe at any time.", 'b-blocks') } }
      }
    }
  ],
  // Custom form: starts empty; add any fields from the inserter.
  custom: []
}